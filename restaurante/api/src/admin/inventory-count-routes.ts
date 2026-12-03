import {
  INVENTORY_COUNT_ERROR_CODES as CODES,
  inventoryCountApplyResponseSchema,
  inventoryCountCaptureResponseSchema,
  inventoryCountDetailResponseSchema,
  inventoryCountListResponseSchema,
  inventoryCountPaths,
  inventoryCountResponseSchema,
  inventoryCountSheetResponseSchema,
  inventoryKardexPaths,
  type InventoryCount as InventoryCountDto,
} from '@restaurante/contracts';
import {
  CountAlreadyOpenError,
  CountClosedError,
  CountNotFoundError,
  InventoryBusyError,
  InventoryValidationError,
  formatDecimal,
  unitsSnapshot,
  type CountLine,
  type CountRepository,
  type InventoryAuthor,
  type InventoryCount,
  type InventoryItem,
} from '@restaurante/core/inventory';
import { toZonedIsoString, type Logger } from '@restaurante/core/shared';

import { ApiHttpError } from '../errors.ts';
import type { AdminAccess, AdminAuth } from './access.ts';
import type { IdempotencyStore } from './idempotency.ts';
import { idempotencyKey, inventoryBusy, routeId, runOnce, type Handler, type RouteContext } from './inventory-shared.ts';
import { createResponder, isRecord, validationFailed } from './responses.ts';

/**
 * Conteos físicos del inventario en `/api/v1/admin/inventario/conteos` (REQ-F-052, T4, RF-T4-4 y RN-T4-4), con
 * las reglas de `core/inventory` (count-repository.ts y kardex-repository.ts). Contrato en
 * `packages/contracts/inventory-counts.ts`.
 *
 * Solo administradores y gerentes (permiso `manage`): Cocina recibe 403 `FORBIDDEN_ROLE` en todas (P-8, CA-18).
 * Orden: sesión (401) -> rol (403) -> CSRF en escrituras (403) -> id (404) -> cuerpo (413/415/400/422) -> reglas
 * (404, 409, 422, 503). Los logs solo llevan ids, estados y conteos de líneas: nunca cantidades, notas ni nombres.
 */

export interface InventoryCountRoutes {
  list: Handler;
  open: Handler;
  get: Handler;
  sheet: Handler;
  capture: Handler;
  apply: Handler;
  cancel: Handler;
}

/** Abrir, capturar (50 filas por página) y cancelar: caben de sobra. */
export const COUNT_BODY_LIMIT = 256 * 1024;
/**
 * Aplicar: el admin acepta un formulario de revisión de hasta 1 MiB (500 diferencias con su nota) y lo reenvía
 * como JSON. Cada byte del formulario da como mucho 2 bytes de JSON (`%01` -> `\u0001`), así que con 2 MiB un
 * formulario aceptado por el admin nunca se rechaza aquí (DEF-003 del QA del PR 3).
 */
export const COUNT_APPLY_BODY_LIMIT = 2 * 1024 * 1024;
const OPEN_FIELDS = ['categoryId'] as const;
const CAPTURE_LINE = ['itemId', 'quantity', 'unit'] as const;
const APPLY_LINE = ['itemId', 'reason', 'note'] as const;

const authorOf = ({ user }: AdminAuth): InventoryAuthor => ({ id: user.id, name: user.displayName });
const pageQuery = (value: string | string[] | undefined): unknown => (value === undefined || value === '' ? undefined : value);

function unknownLineFields(lines: unknown, allowed: readonly string[]): Record<string, string> {
  if (!Array.isArray(lines)) return {};
  const fields: Record<string, string> = {};
  // Array.isArray lo tipa como any[]: sus elementos aún no están validados.
  for (const [index, line] of (lines as unknown[]).entries()) {
    if (!isRecord(line)) continue;
    for (const key of Object.keys(line)) if (!allowed.includes(key)) fields[`lines.${index}.${key}`] = 'Campo desconocido.';
  }
  return fields;
}

const itemDto = (item: InventoryItem) => ({ id: item.id, name: item.name, type: item.type, baseUnit: item.baseUnit, active: item.active });

export function createInventoryCountRoutes({
  access,
  counts,
  idempotency,
  timeZone,
  logger,
}: {
  access: AdminAccess;
  counts: CountRepository;
  idempotency: IdempotencyStore<InventoryCount>;
  timeZone: string;
  logger: Logger;
}): InventoryCountRoutes {
  const { send, closedBody } = createResponder(logger);
  const iso = (date: Date) => toZonedIsoString(date, timeZone);
  const countNotFound = () => new ApiHttpError(404, CODES.COUNT_NOT_FOUND, 'Conteo no encontrado.');

  const countDto = (count: InventoryCount, categoryName: string | null): InventoryCountDto => ({
    id: count.id,
    status: count.status,
    category: count.categoryId === null ? null : { id: count.categoryId, name: categoryName ?? '' },
    openedAt: iso(count.openedAt),
    openedBy: count.openedByName,
    closedAt: count.closedAt === null ? null : iso(count.closedAt),
    closedBy: count.closedByName,
    documentId: count.documentId,
    version: count.version,
  });

  const lineDto = (line: CountLine) => ({
    countedQuantity: formatDecimal(line.countedQuantity),
    enteredQuantity: formatDecimal(line.enteredQuantity),
    enteredUnit: line.enteredUnit,
    theoreticalQuantity: formatDecimal(line.theoreticalQuantity),
    difference: formatDecimal(line.countedQuantity - line.theoreticalQuantity),
    reason: line.reason,
    note: line.note,
    capturedAt: iso(line.capturedAt),
    capturedBy: line.capturedByName,
  });

  /** Errores de dominio -> 404, 409, 422 y 503. El resto (DatabaseUnavailableError: 503) sigue al manejador central. */
  async function run(ctx: RouteContext, task: () => Promise<void>): Promise<void> {
    try {
      await task();
    } catch (err) {
      if (err instanceof InventoryValidationError) return validationFailed(ctx, err.fields);
      if (err instanceof CountNotFoundError) throw countNotFound();
      if (err instanceof CountClosedError) throw new ApiHttpError(409, CODES.COUNT_CLOSED, err.message);
      if (err instanceof CountAlreadyOpenError) {
        ctx.status = 409;
        ctx.body = { error: { code: CODES.COUNT_ALREADY_OPEN, message: err.message, countId: err.countId } };
        return;
      }
      if (err instanceof InventoryBusyError) throw inventoryBusy(ctx, logger);
      throw err;
    }
  }

  /** Detalle del conteo: su cabecera con el nombre de la categoría (lo da `get`). */
  async function detailOf(id: number): Promise<InventoryCountDto> {
    const detail = await counts.get(id);
    return countDto(detail.count, detail.categoryName);
  }

  return Object.freeze<InventoryCountRoutes>({
    async list(ctx) {
      await access.inventory(ctx, { write: false });
      await run(ctx, async () => {
        const result = await counts.list(pageQuery(ctx.query.pagina));
        send(ctx, inventoryCountListResponseSchema, { counts: result.counts.map((count) => countDto(count, count.categoryName)), page: result.page });
      });
    },

    async open(ctx) {
      const auth = await access.inventory(ctx, { write: true });
      const key = idempotencyKey(ctx);
      const body = await closedBody(ctx, OPEN_FIELDS, COUNT_BODY_LIMIT);
      if (!body) return;
      await run(ctx, async () => {
        const { value, replayed } = await runOnce(logger, { store: idempotency, scope: 'inventario-conteos', auth, key, body }, () => counts.open({ categoryId: body.categoryId }, authorOf(auth)));
        logger.info(replayed ? 'inventory_count_open_replayed' : 'inventory_count_opened', { countId: value.id, scope: value.categoryId === null ? 'all' : 'category' });
        if (!replayed) ctx.set('Location', inventoryCountPaths.count(value.id));
        send(ctx, inventoryCountResponseSchema, { count: await detailOf(value.id) }, replayed ? 200 : 201);
      });
    },

    async get(ctx) {
      await access.inventory(ctx, { write: false });
      const id = routeId(ctx, countNotFound);
      await run(ctx, async () => {
        const detail = await counts.get(id);
        send(ctx, inventoryCountDetailResponseSchema, {
          count: countDto(detail.count, detail.categoryName),
          lines: detail.entries.map(({ item, line }) => ({ ...lineDto(line), item: itemDto(item) })),
        });
      });
    },

    async sheet(ctx) {
      await access.inventory(ctx, { write: false });
      const id = routeId(ctx, countNotFound);
      await run(ctx, async () => {
        const sheet = await counts.sheet(id, pageQuery(ctx.query.pagina));
        send(ctx, inventoryCountSheetResponseSchema, {
          count: countDto(sheet.count, sheet.categoryName),
          entries: sheet.entries.map(({ item, quantity, line }) => ({ item: { ...itemDto(item), units: unitsSnapshot(item.units) }, quantity: formatDecimal(quantity), line: line ? lineDto(line) : null })),
          page: sheet.page,
          captured: sheet.captured,
        });
      });
    },

    async capture(ctx) {
      const auth = await access.inventory(ctx, { write: true });
      const id = routeId(ctx, countNotFound);
      const body = await closedBody(ctx, ['lines'], COUNT_BODY_LIMIT);
      if (!body) return;
      const unknownFields = unknownLineFields(body.lines, CAPTURE_LINE);
      if (Object.keys(unknownFields).length > 0) return validationFailed(ctx, unknownFields);
      await run(ctx, async () => {
        const result = await counts.capture(id, { lines: body.lines }, authorOf(auth));
        logger.info('inventory_count_captured', { countId: id, lines: Array.isArray(body.lines) ? body.lines.length : 0, captured: result.captured });
        send(ctx, inventoryCountCaptureResponseSchema, { count: await detailOf(id), captured: result.captured });
      });
    },

    async apply(ctx) {
      const auth = await access.inventory(ctx, { write: true });
      const id = routeId(ctx, countNotFound);
      const body = await closedBody(ctx, ['lines'], COUNT_APPLY_BODY_LIMIT);
      if (!body) return;
      const unknownFields = unknownLineFields(body.lines, APPLY_LINE);
      if (Object.keys(unknownFields).length > 0) return validationFailed(ctx, unknownFields);
      await run(ctx, async () => {
        const result = await counts.apply(id, { lines: body.lines }, authorOf(auth));
        logger.info(result.replayed ? 'inventory_count_apply_replayed' : 'inventory_count_applied', { countId: id, documentId: result.document?.id ?? null });
        if (!result.replayed && result.document) ctx.set('Location', inventoryKardexPaths.document(result.document.id));
        send(ctx, inventoryCountApplyResponseSchema, { count: await detailOf(id), documentId: result.document?.id ?? null, replayed: result.replayed }, result.replayed ? 200 : 201);
      });
    },

    async cancel(ctx) {
      const auth = await access.inventory(ctx, { write: true });
      const id = routeId(ctx, countNotFound);
      const body = await closedBody(ctx, [], COUNT_BODY_LIMIT);
      if (!body) return;
      await run(ctx, async () => {
        await counts.cancel(id, authorOf(auth));
        logger.info('inventory_count_cancelled', { countId: id });
        send(ctx, inventoryCountResponseSchema, { count: await detailOf(id) });
      });
    },
  });
}
