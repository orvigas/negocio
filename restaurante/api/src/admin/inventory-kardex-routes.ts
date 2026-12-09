import {
  INVENTORY_ERROR_CODES,
  INVENTORY_KARDEX_ERROR_CODES as CODES,
  inventoryKardexPaths,
  itemKardexResponseSchema,
  kardexDocumentDetailKitchenResponseSchema,
  kardexDocumentDetailResponseSchema,
  kardexDocumentListKitchenResponseSchema,
  kardexDocumentListResponseSchema,
  kardexDocumentWriteKitchenResponseSchema,
  kardexDocumentWriteResponseSchema,
  kardexOptionsKitchenResponseSchema,
  kardexOptionsResponseSchema,
  kardexReversalPreviewResponseSchema,
  productionPreviewKitchenResponseSchema,
  productionPreviewResponseSchema,
  reorderResponseSchema,
  reorderSummaryResponseSchema,
  stockKitchenResponseSchema,
  stockResponseSchema,
  type KardexDocument as KardexDocumentDto,
  type KardexMovement as KardexMovementDto,
} from '@restaurante/contracts';
import {
  AMOUNT_SCALE,
  AlreadyReversedError,
  COST_SCALE,
  CountNotReversibleError,
  DocumentHasReturnsError,
  DocumentNotFoundError,
  DocumentNotReturnableError,
  DocumentReversedError,
  IdempotencyKeyReusedError as KardexKeyReusedError,
  IncompleteCostUnconfirmedError,
  InitialBalanceNotAllowedError,
  InventoryBusyError,
  InventoryValidationError,
  ItemNotFoundError,
  KITCHEN_DOCUMENT_TYPES,
  NoActiveRecipeError,
  RecipeVersionChangedError,
  ReversalNotReversibleError,
  SaleDocumentNotReversibleError,
  TOTAL_SCALE,
  formatDecimal,
  movementTypeLabel,
  unitsSnapshot,
  type DocumentDetail,
  type DocumentResult,
  type InventoryAuthor,
  type InventoryItem,
  type KardexDocument,
  type KardexMovement,
  type KardexRepository,
  type Supplier,
  type ReorderStatus,
  type WriteOptions,
} from '@restaurante/core/inventory';
import { hasInventoryPermission, type InventoryPermission } from '@restaurante/core/identity';
import { toZonedIsoString, type Logger } from '@restaurante/core/shared';

import { ApiHttpError } from '../errors.ts';
import type { AdminAccess, AdminAuth } from './access.ts';
import { holdsStock, idempotencyKey, inventoryBusy, routeId, type Handler, type RouteContext } from './inventory-shared.ts';
import { createResponder, isRecord, validationFailed } from './responses.ts';

/**
 * Kardex del inventario en `/api/v1/admin/inventario` (REQ-F-051, RF-2 a RF-9), con las reglas de
 * `core/inventory` (kardex-repository.ts):
 *
 *   GET  /kardex/opciones                       -> { items, suppliers }   (opciones de los formularios)
 *   POST /documentos/saldo-inicial | /compras | /ajustes  (Idempotency-Key) -> 201 { document, replayed: false } | 200 reenvío
 *   POST /documentos/:id/devoluciones           (Idempotency-Key) -> 201 | 200
 *   GET  /documentos/:id/reversion              -> { lines }          (vista previa, RF-4)
 *   POST /documentos/:id/reversion              (Idempotency-Key) -> 201 | 200
 *   GET  /documentos?tipo=&proveedor=&pagina=   -> { documents, page }
 *   GET  /documentos/:id                        -> { document, lines, returns }
 *   GET  /existencias?q=&categoria=&tipo=&estado=&pagina= -> { entries, totals, page }
 *   GET  /articulos/:id/kardex?pagina=          -> { item, stock, movements, page }
 *
 * REQ-F-052 (T4, PR 2), abiertas también a Cocina (permiso `operate`; su respuesta, sin costos):
 *
 *   POST /documentos/produccion/vista-previa    -> plan del lote con la receta vigente (no escribe)
 *   POST /documentos/produccion | /mermas | /consumo-interno  (Idempotency-Key) -> 201 | 200
 *
 * Cocina además lee (permiso `read`) la lista y el detalle de los documentos de T4 y de sus reversiones, y
 * las opciones de los formularios, siempre con los esquemas `…Kitchen…` (estrictos). Revertir pide `manage`.
 *
 * Ninguna ruta edita ni borra documentos o movimientos (RN-T3-9, CA-15). La clave `Idempotency-Key` de
 * los documentos es persistente (DT-14): sobrevive a un reinicio de la `api`. Orden: sesión (401) ->
 * rol administrador o gerente (403) -> CSRF en escrituras (403) -> id (404) -> cuerpo (413/415/400/422)
 * -> reglas (422, 409, 503). Los logs solo llevan ids, tipos y conteos: nunca costos, cantidades,
 * nombres ni datos del proveedor (CA-27).
 */

export interface InventoryKardexRoutes {
  options: Handler;
  initialBalance: Handler;
  purchase: Handler;
  adjustment: Handler;
  supplierReturn: Handler;
  reversalPreview: Handler;
  reverse: Handler;
  waste: Handler;
  internalUse: Handler;
  productionPreview: Handler;
  production: Handler;
  listDocuments: Handler;
  getDocument: Handler;
  stock: Handler;
  reorder: Handler;
  reorderSummary: Handler;
  itemKardex: Handler;
}

/** 50 líneas con sus textos caben de sobra. */
export const KARDEX_BODY_LIMIT = 64 * 1024;
const BODIES = Object.freeze({
  initialBalance: { fields: ['occurredOn', 'note', 'lines'], line: ['itemId', 'quantity', 'unit', 'unitCost'] },
  purchase: { fields: ['occurredOn', 'supplierId', 'reference', 'note', 'lines'], line: ['itemId', 'quantity', 'unit', 'amount'] },
  adjustment: { fields: ['occurredOn', 'reason', 'note', 'lines'], line: ['itemId', 'direction', 'quantity', 'unit', 'unitCost'] },
  supplierReturn: { fields: ['occurredOn', 'note', 'lines'], line: ['sourceMovementId', 'quantity'] },
  reversal: { fields: ['reason'], line: [] },
  outflow: { fields: ['occurredOn', 'reason', 'note', 'lines'], line: ['itemId', 'quantity', 'unit'] },
  productionPreview: { fields: ['itemId', 'batches', 'actualQuantity', 'occurredOn', 'note'], line: [] },
  production: { fields: ['itemId', 'recipeVersionId', 'batches', 'actualQuantity', 'occurredOn', 'note', 'confirmIncompleteCost'], line: [] },
} as const);
/** Tipos que Cocina puede pedir en el filtro de documentos (DT-T4-2). */
const KITCHEN_DOCUMENT_FILTER: readonly string[] = [...KITCHEN_DOCUMENT_TYPES, 'reversion'];
/** Claves de core -> parámetros de la query (los `fields` de un 422 usan los nombres de la query). */
const DOCUMENT_FILTER_FIELDS: Readonly<Record<string, string>> = Object.freeze({ type: 'tipo', supplierId: 'proveedor', page: 'pagina' });
const STOCK_FILTER_FIELDS: Readonly<Record<string, string>> = Object.freeze({ q: 'q', categoryId: 'categoria', type: 'tipo', status: 'estado', page: 'pagina' });
const KARDEX_FILTER_FIELDS: Readonly<Record<string, string>> = Object.freeze({ page: 'pagina' });
/** Estado de Existencias: valores de la query -> core. `sin_costo` no existe para quien no ve costos (REQ-F-052). */
const STOCK_STATUS: Readonly<Record<string, string>> = Object.freeze({ todos: 'all', negativos: 'negative', sin_costo: 'no_cost', critico: 'critical', por_reordenar: 'reorder' });
const KITCHEN_STOCK_STATUS: Readonly<Record<string, string>> = Object.freeze({ todos: 'all', negativos: 'negative', critico: 'critical', por_reordenar: 'reorder' });
/** Estado de reposición: core -> contrato (REQ-F-052). */
const REORDER_STATUS = Object.freeze({ critical: 'critico', reorder: 'por_reordenar' } as const satisfies Record<ReorderStatus, string>);
const reorderStatusDto = (status: ReorderStatus | null) => (status === null ? null : REORDER_STATUS[status]);
const threshold = (value: bigint | null): string | null => (value === null ? null : formatDecimal(value));

const authorOf = ({ user }: AdminAuth): InventoryAuthor => ({ id: user.id, name: user.displayName });
const queryValue = (value: string | string[] | undefined): unknown => (value === undefined || value === '' ? undefined : value);
const renameFields = (fields: Record<string, string>, names: Readonly<Record<string, string>>): Record<string, string> =>
  Object.fromEntries(Object.entries(fields).map(([key, message]) => [names[key] ?? key, message]));
const quantity = (value: bigint): string => formatDecimal(value);
const cost = (value: bigint | null): string | null => (value === null ? null : formatDecimal(value, COST_SCALE));
const total = (value: bigint | null): string | null => (value === null ? null : formatDecimal(value, TOTAL_SCALE));

/** Campos desconocidos dentro de `lines`: 422 por línea (también la línea es un objeto cerrado). */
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

const stockItem = (item: InventoryItem) => ({ id: item.id, name: item.name, kind: item.kind, type: item.type, baseUnit: item.baseUnit, active: item.active });


/** Copia sin los campos indicados (los costos que Cocina no recibe; REQ-F-052, CA-19). */
function without<T extends object, K extends keyof T & string>(record: T, keys: readonly K[]): Omit<T, K> {
  // Object.fromEntries pierde el tipo; las claves restantes son exactamente las de T sin K.
  return Object.fromEntries(Object.entries(record).filter(([key]) => !(keys as readonly string[]).includes(key))) as Omit<T, K>;
}

export function createInventoryKardexRoutes({ access, kardex, timeZone, logger }: { access: AdminAccess; kardex: KardexRepository; timeZone: string; logger: Logger }): InventoryKardexRoutes {
  const { send, closedBody } = createResponder(logger);
  const iso = (date: Date) => toZonedIsoString(date, timeZone);
  const documentNotFound = () => new ApiHttpError(404, CODES.DOCUMENT_NOT_FOUND, 'Documento no encontrado.');
  const itemNotFound = () => new ApiHttpError(404, INVENTORY_ERROR_CODES.ITEM_NOT_FOUND, 'Artículo no encontrado.');

  const documentDto = (document: KardexDocument, supplier: { id: number; name: string } | null): KardexDocumentDto => ({
    id: document.id,
    type: document.type,
    typeLabel: movementTypeLabel(document.type),
    occurredOn: document.occurredOn,
    recordedAt: iso(document.recordedAt),
    supplier,
    reference: document.reference,
    costBasis: document.costBasis,
    reason: document.reason,
    note: document.note,
    totalCost: formatDecimal(document.totalCost, TOTAL_SCALE),
    reversesDocumentId: document.reversesDocumentId,
    reversedById: document.reversedById,
    sourceDocumentId: document.sourceDocumentId,
    author: document.actorName,
    costIncomplete: document.costIncomplete,
  });
  /** Documento para Cocina (REQ-F-052, CA-19): sin el total. */
  const kitchenDocumentDto = (document: KardexDocument) => without(documentDto(document, null), ['totalCost']);
  /** Documentos que ve Cocina (DT-T4-2): los de T4 y las reversiones de esos documentos. */
  const inKitchenScope = (detail: Pick<DocumentDetail, 'document' | 'reversesType'>): boolean =>
    KITCHEN_DOCUMENT_TYPES.includes(detail.document.type) || (detail.document.type === 'reversion' && detail.reversesType !== null && KITCHEN_DOCUMENT_TYPES.includes(detail.reversesType));
  const productionDto = (detail: DocumentDetail) =>
    detail.production === null
      ? null
      : {
          item: { id: detail.production.itemId, name: detail.production.itemName, baseUnit: detail.production.baseUnit as InventoryItem['baseUnit'] },
          recipeVersionId: detail.production.recipeVersionId,
          recipeVersionNumber: detail.production.versionNumber,
          batches: quantity(detail.production.batches),
          expectedQuantity: quantity(detail.production.expectedQuantity),
          actualQuantity: quantity(detail.production.actualQuantity),
        };
  const forbiddenDocument = () => new ApiHttpError(403, 'FORBIDDEN_ROLE', 'No tienes permiso para gestionar el inventario.');

  const movementDto = (movement: KardexMovement): KardexMovementDto => ({
    id: movement.id,
    documentId: movement.documentId,
    line: movement.line,
    itemId: movement.itemId,
    seq: movement.seq,
    type: movement.type,
    typeLabel: movementTypeLabel(movement.type),
    quantity: quantity(movement.quantity),
    enteredQuantity: quantity(movement.enteredQuantity),
    enteredUnit: movement.enteredUnit,
    balanceBefore: quantity(movement.balanceBefore),
    balanceAfter: quantity(movement.balanceAfter),
    unitCost: cost(movement.unitCost),
    lineTotal: total(movement.lineTotal),
    avgCostBefore: cost(movement.avgCostBefore),
    avgCostAfter: cost(movement.avgCostAfter),
    sourceMovementId: movement.sourceMovementId,
    recordedAt: iso(movement.recordedAt),
    author: movement.actorName,
  });

  const supplierRef = (supplier: Supplier | null) => (supplier ? { id: supplier.id, name: supplier.name } : null);

  /** Errores de dominio -> 404, 409, 422 y 503. El resto (DatabaseUnavailableError: 503) sigue al manejador central. */
  async function run(ctx: RouteContext, task: () => Promise<void>, fieldNames?: Readonly<Record<string, string>>): Promise<void> {
    try {
      await task();
    } catch (err) {
      if (err instanceof InventoryValidationError) return validationFailed(ctx, fieldNames ? renameFields(err.fields, fieldNames) : err.fields);
      if (err instanceof DocumentNotFoundError) throw documentNotFound();
      if (err instanceof ItemNotFoundError) throw itemNotFound();
      if (err instanceof InitialBalanceNotAllowedError) {
        ctx.status = 409;
        ctx.body = { error: { code: CODES.INITIAL_BALANCE_NOT_ALLOWED, message: err.message, items: err.items } };
        return;
      }
      if (err instanceof DocumentHasReturnsError) {
        ctx.status = 409;
        ctx.body = { error: { code: CODES.DOCUMENT_HAS_RETURNS, message: err.message, returnIds: err.returnIds } };
        return;
      }
      if (err instanceof AlreadyReversedError) throw new ApiHttpError(409, CODES.ALREADY_REVERSED, err.message);
      if (err instanceof ReversalNotReversibleError) throw new ApiHttpError(409, CODES.REVERSAL_NOT_REVERSIBLE, err.message);
      if (err instanceof DocumentNotReturnableError) throw new ApiHttpError(409, CODES.DOCUMENT_NOT_RETURNABLE, err.message);
      if (err instanceof DocumentReversedError) throw new ApiHttpError(409, CODES.DOCUMENT_REVERSED, err.message);
      if (err instanceof CountNotReversibleError) throw new ApiHttpError(409, CODES.COUNT_NOT_REVERSIBLE, err.message);
      if (err instanceof SaleDocumentNotReversibleError) throw new ApiHttpError(409, CODES.SALE_DOCUMENT_NOT_REVERSIBLE, err.message);
      if (err instanceof NoActiveRecipeError) throw new ApiHttpError(409, CODES.NO_ACTIVE_RECIPE, err.message);
      if (err instanceof RecipeVersionChangedError) {
        ctx.status = 409;
        ctx.body = { error: { code: CODES.RECIPE_VERSION_CHANGED, message: err.message, currentVersionId: err.currentVersionId } };
        return;
      }
      if (err instanceof IncompleteCostUnconfirmedError) {
        // Solo nombres de ingredientes: también lo ve Cocina (CA-19).
        ctx.status = 409;
        ctx.body = { error: { code: CODES.INCOMPLETE_COST_UNCONFIRMED, message: err.message, missing: err.missing } };
        return;
      }
      if (err instanceof KardexKeyReusedError) {
        logger.warn('inventory_document_key_reused', { path: ctx.path });
        throw new ApiHttpError(422, 'IDEMPOTENCY_KEY_REUSED', 'La clave de idempotencia ya se usó con otros datos: no se guardó nada.');
      }
      if (err instanceof InventoryBusyError) throw inventoryBusy(ctx, logger);
      throw err;
    }
  }

  /**
   * Escritura de un documento: cuerpo cerrado (también por línea), clave persistente y respuesta 201 o 200.
   * Con `withId`, el `:id` de la ruta se lee después del acceso (DEF-003: 401 y 403 antes que 404).
   */
  async function writeDocument(
    ctx: RouteContext,
    body: { fields: readonly string[]; line: readonly string[] },
    write: (input: Record<string, unknown>, author: InventoryAuthor, options: WriteOptions, id: number) => Promise<DocumentResult>,
    withId = false,
    permission: InventoryPermission = 'manage',
  ): Promise<void> {
    const auth = await access.inventory(ctx, { write: true, permission });
    const costs = hasInventoryPermission(auth.user, 'costs');
    const id = withId ? routeId(ctx, documentNotFound) : 0;
    const key = idempotencyKey(ctx);
    const input = await closedBody(ctx, body.fields, KARDEX_BODY_LIMIT);
    if (!input) return;
    const unknownFields = unknownLineFields(input.lines, body.line);
    if (Object.keys(unknownFields).length > 0) return validationFailed(ctx, unknownFields);
    await run(ctx, async () => {
      const { document, replayed } = await write(input, authorOf(auth), { requestId: key === '' ? null : key }, id);
      const detail = await kardex.getDocument(document.id);
      logger.info(replayed ? 'inventory_document_replayed' : 'inventory_document_created', {
        documentId: document.id,
        type: document.type,
        lines: detail.lines.length,
        ...(document.reversesDocumentId === null ? {} : { reversesDocumentId: document.reversesDocumentId }),
      });
      if (!replayed) ctx.set('Location', inventoryKardexPaths.document(document.id));
      if (!costs) return send(ctx, kardexDocumentWriteKitchenResponseSchema, { costsVisible: false, document: kitchenDocumentDto(detail.document), replayed }, replayed ? 200 : 201);
      send(ctx, kardexDocumentWriteResponseSchema, { document: documentDto(detail.document, supplierRef(detail.supplier)), replayed }, replayed ? 200 : 201);
    });
  }

  return Object.freeze<InventoryKardexRoutes>({
    async options(ctx) {
      const auth = await access.inventory(ctx, { write: false, permission: 'operate' });
      await run(ctx, async () => {
        const { items, suppliers, today } = await kardex.formOptions();
        if (!hasInventoryPermission(auth.user, 'costs')) {
          send(ctx, kardexOptionsKitchenResponseSchema, { costsVisible: false, items: items.map(({ item }) => ({ ...stockItem(item), units: unitsSnapshot(item.units) })), today });
          return;
        }
        send(ctx, kardexOptionsResponseSchema, {
          items: items.map(({ item, avgCost, initialBalanceAllowed }) => ({
            ...stockItem(item),
            units: unitsSnapshot(item.units),
            referenceCost: cost(item.referenceCost),
            avgCost: cost(avgCost),
            initialBalanceAllowed,
          })),
          suppliers: suppliers.map((supplier) => ({ id: supplier.id, name: supplier.name })),
          today,
        });
      });
    },

    initialBalance: (ctx) => writeDocument(ctx, BODIES.initialBalance, (input, author, options) => kardex.createInitialBalance(input, author, options)),
    purchase: (ctx) => writeDocument(ctx, BODIES.purchase, (input, author, options) => kardex.createPurchase(input, author, options)),
    adjustment: (ctx) => writeDocument(ctx, BODIES.adjustment, (input, author, options) => kardex.createAdjustment(input, author, options)),

    supplierReturn: (ctx) => writeDocument(ctx, BODIES.supplierReturn, (input, author, options, id) => kardex.createSupplierReturn(id, input, author, options), true),
    reverse: (ctx) => writeDocument(ctx, BODIES.reversal, (input, author, options, id) => kardex.reverseDocument(id, input, author, options), true),
    waste: (ctx) => writeDocument(ctx, BODIES.outflow, (input, author, options) => kardex.createWaste(input, author, options), false, 'operate'),
    internalUse: (ctx) => writeDocument(ctx, BODIES.outflow, (input, author, options) => kardex.createInternalUse(input, author, options), false, 'operate'),
    production: (ctx) => writeDocument(ctx, BODIES.production, (input, author, options) => kardex.createProduction(input, author, options), false, 'operate'),

    /** Vista previa del lote (REQ-F-052, D-SF-1): no escribe nada; Cocina la recibe sin costos ni importes. */
    async productionPreview(ctx) {
      const auth = await access.inventory(ctx, { write: true, permission: 'operate' });
      const costs = hasInventoryPermission(auth.user, 'costs');
      const input = await closedBody(ctx, BODIES.productionPreview.fields, KARDEX_BODY_LIMIT);
      if (!input) return;
      await run(ctx, async () => {
        const plan = await kardex.previewProduction(input);
        const common = {
          item: { id: plan.item.id, name: plan.item.name, baseUnit: plan.item.baseUnit },
          recipeVersion: { id: plan.version.id, number: plan.version.number, yieldQuantity: quantity(plan.version.yieldQuantity) },
          batches: quantity(plan.batches),
          expectedQuantity: quantity(plan.expectedQuantity),
          actualQuantity: quantity(plan.actualQuantity),
          missing: plan.missing,
          costIncomplete: plan.costIncomplete,
        };
        const line = (ingredient: (typeof plan.ingredients)[number]) => ({
          itemId: ingredient.itemId,
          name: ingredient.name,
          baseUnit: ingredient.baseUnit as InventoryItem['baseUnit'],
          active: ingredient.active,
          quantity: quantity(ingredient.quantity),
          inventoriable: ingredient.inventoriable,
          balanceAfter: ingredient.balanceAfter === null ? null : quantity(ingredient.balanceAfter),
          negative: ingredient.negative,
        });
        if (!costs) {
          send(ctx, productionPreviewKitchenResponseSchema, { ...common, costsVisible: false, lines: plan.ingredients.map(line) });
          return;
        }
        send(ctx, productionPreviewResponseSchema, {
          ...common,
          lines: plan.ingredients.map((ingredient) => ({ ...line(ingredient), unitCost: cost(ingredient.unitCost), value: total(ingredient.value) })),
          entry: { unitCost: formatDecimal(plan.entryUnitCost, COST_SCALE), value: formatDecimal(plan.entryValue, TOTAL_SCALE) },
        });
      });
    },

    async reversalPreview(ctx) {
      await access.inventory(ctx, { write: false });
      const id = routeId(ctx, documentNotFound);
      await run(ctx, async () => {
        const lines = await kardex.previewReversal(id);
        send(ctx, kardexReversalPreviewResponseSchema, {
          lines: lines.map((line) => ({ itemId: line.itemId, itemName: line.itemName, quantity: quantity(line.quantity), unitCost: cost(line.unitCost), balanceAfter: quantity(line.balanceAfter), negative: line.negative })),
        });
      });
    },

    /** REQ-F-052 (DT-T4-2): Cocina ve los documentos de T4 de todos los usuarios y sus reversiones, sin costos. */
    async listDocuments(ctx) {
      const auth = await access.inventory(ctx, { write: false, permission: 'read' });
      const costs = hasInventoryPermission(auth.user, 'costs');
      const { tipo, proveedor, pagina } = ctx.query;
      const type = queryValue(tipo);
      if (!costs && type !== undefined && !(typeof type === 'string' && KITCHEN_DOCUMENT_FILTER.includes(type))) return validationFailed(ctx, { tipo: 'Elige producción, merma, consumo interno o reversión.' });
      await run(
        ctx,
        async () => {
          const result = await kardex.listDocuments({ type, supplierId: queryValue(proveedor), page: queryValue(pagina), scope: costs ? null : KITCHEN_DOCUMENT_TYPES });
          if (!costs) {
            send(ctx, kardexDocumentListKitchenResponseSchema, { costsVisible: false, documents: result.documents.map(kitchenDocumentDto), page: result.page });
            return;
          }
          send(ctx, kardexDocumentListResponseSchema, {
            documents: result.documents.map((document) =>
              documentDto(document, document.supplierId === null ? null : { id: document.supplierId, name: document.supplierName ?? '' }),
            ),
            page: result.page,
          });
        },
        DOCUMENT_FILTER_FIELDS,
      );
    },

    async getDocument(ctx) {
      const auth = await access.inventory(ctx, { write: false, permission: 'read' });
      const costs = hasInventoryPermission(auth.user, 'costs');
      const id = routeId(ctx, documentNotFound);
      await run(ctx, async () => {
        const detail = await kardex.getDocument(id);
        if (!costs) {
          // DT-T4-2: fuera de su alcance, Cocina recibe el mismo 403 que en el resto del inventario.
          if (!inKitchenScope(detail)) {
            logger.warn('admin_forbidden', { path: ctx.path, method: ctx.method, userId: auth.user.id });
            throw forbiddenDocument();
          }
          send(ctx, kardexDocumentDetailKitchenResponseSchema, {
            costsVisible: false,
            document: kitchenDocumentDto(detail.document),
            lines: detail.lines.map((line) => ({
              ...without(movementDto(line), ['unitCost', 'lineTotal', 'avgCostBefore', 'avgCostAfter']),
              itemName: line.itemName,
              baseUnit: line.baseUnit as InventoryItem['baseUnit'],
            })),
            production: productionDto(detail),
          });
          return;
        }
        send(ctx, kardexDocumentDetailResponseSchema, {
          document: documentDto(detail.document, supplierRef(detail.supplier)),
          lines: detail.lines.map((line) => ({ ...movementDto(line), itemName: line.itemName, baseUnit: line.baseUnit as InventoryItem['baseUnit'], returnable: line.returnable === null ? null : quantity(line.returnable) })),
          returns: detail.returns.map((document) => documentDto(document, supplierRef(detail.supplier))),
          production: productionDto(detail),
          countId: detail.countId,
        });
      });
    },

    /**
     * Existencias (REQ-F-051, RF-7). REQ-F-052: también Cocina (`read`), con la respuesta sin costos (RN-T4-8 y
     * CA-19); cada entrada lleva su estado de reposición y sus umbrales.
     */
    async stock(ctx) {
      const auth = await access.inventory(ctx, { write: false, permission: 'read' });
      const costs = hasInventoryPermission(auth.user, 'costs');
      const { q, categoria, tipo, estado, pagina } = ctx.query;
      const status = queryValue(estado);
      const statuses = costs ? STOCK_STATUS : KITCHEN_STOCK_STATUS;
      await run(
        ctx,
        async () => {
          const result = await kardex
            .listStock({
              q: queryValue(q),
              categoryId: queryValue(categoria),
              type: queryValue(tipo),
              status: typeof status === 'string' ? (statuses[status] ?? `?${status}`) : status,
              page: queryValue(pagina),
            })
            .catch((err: unknown) => {
              // DEF-002 (QA del PR 1 de REQ-F-052): a Cocina no se le ofrece «sin costo» entre las opciones.
              if (!costs && err instanceof InventoryValidationError && err.fields.status !== undefined) {
                throw new InventoryValidationError({ ...err.fields, status: 'Elige todos, negativos, crítico o por reordenar.' });
              }
              throw err;
            });
          const base = (entry: (typeof result.entries)[number]) => ({
            item: stockItem(entry.item),
            categoryName: entry.categoryName,
            quantity: quantity(entry.quantity),
            negative: entry.negative,
            reorderStatus: reorderStatusDto(entry.reorderStatus),
            minQuantity: threshold(entry.item.minQuantity),
            reorderPoint: threshold(entry.item.reorderPoint),
          });
          if (!costs) {
            send(ctx, stockKitchenResponseSchema, { costsVisible: false, entries: result.entries.map(base), page: result.page });
            return;
          }
          send(ctx, stockResponseSchema, {
            entries: result.entries.map((entry) => ({
              ...base(entry),
              avgCost: cost(entry.avgCost),
              lastCost: cost(entry.lastCost),
              value: entry.value === null ? null : formatDecimal(entry.value, AMOUNT_SCALE),
              noCost: entry.noCost,
            })),
            totals: { positiveValue: formatDecimal(result.totals.positiveValue, AMOUNT_SCALE), negativeValue: formatDecimal(result.totals.negativeValue, AMOUNT_SCALE), noCostCount: result.totals.noCostCount },
            page: result.page,
          });
        },
        STOCK_FILTER_FIELDS,
      );
    },

    /** Lista Por reordenar (REQ-F-052, RF-T4-6): sin costos, para todos los roles del inventario. */
    async reorder(ctx) {
      await access.inventory(ctx, { write: false, permission: 'read' });
      await run(
        ctx,
        async () => {
          const result = await kardex.listReorder(queryValue(ctx.query.pagina));
          send(ctx, reorderResponseSchema, {
            entries: result.entries.map((entry) => ({
              item: stockItem(entry.item),
              categoryName: entry.categoryName,
              quantity: quantity(entry.quantity),
              status: REORDER_STATUS[entry.status],
              minQuantity: threshold(entry.item.minQuantity),
              reorderPoint: threshold(entry.item.reorderPoint),
              deficit: quantity(entry.deficit),
            })),
            page: result.page,
          });
        },
        KARDEX_FILTER_FIELDS,
      );
    },

    /** Aviso de la cabecera (REQ-F-052, RF-T4-6): cuántos en Crítico y cuántos Por reordenar. */
    async reorderSummary(ctx) {
      await access.inventory(ctx, { write: false, permission: 'read' });
      await run(ctx, async () => send(ctx, reorderSummaryResponseSchema, await kardex.reorderSummary()));
    },

    async itemKardex(ctx) {
      await access.inventory(ctx, { write: false });
      const id = routeId(ctx, itemNotFound);
      await run(
        ctx,
        async () => {
          const view = await kardex.itemKardex(id, queryValue(ctx.query.pagina));
          send(ctx, itemKardexResponseSchema, {
            item: stockItem(view.item),
            stock: view.stock && holdsStock(view.item) ? { quantity: quantity(view.stock.quantity), avgCost: cost(view.stock.avgCost), lastCost: cost(view.stock.lastCost) } : null,
            movements: view.movements.map((movement) => ({
              ...movementDto(movement),
              occurredOn: view.occurredOn.get(movement.documentId) ?? movement.recordedAt.toISOString().slice(0, 10),
              // D-SF-5: la entrada de un lote marcado lleva «Costo incompleto».
              costIncomplete: movement.quantity > 0n && view.incomplete.has(movement.documentId),
            })),
            page: view.page,
          });
        },
        KARDEX_FILTER_FIELDS,
      );
    },
  });
}
