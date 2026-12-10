import {
  CASH_ERROR_CODES as CODES,
  cashCloseResponseSchema,
  cashCutListResponseSchema,
  cashCutResponseSchema,
  cashCutXResponseSchema,
  cashFloatResponseSchema,
  cashMovementListResponseSchema,
  cashMovementWriteResponseSchema,
  cashOpenResponseSchema,
  cashOutOfCutResponseSchema,
  cashStateResponseSchema,
  cashPaths,
  paymentMethodHistoryResponseSchema,
  paymentMethodListResponseSchema,
  paymentMethodWriteResponseSchema,
  type CashCutResultDto,
  type CashMovementDto,
  type CashSessionManagerDto,
  type PaymentMethodDto,
} from '@restaurante/contracts';
import { hasCashPermission, type UserRecord } from '@restaurante/core/identity';
import { InventoryBusyError, businessDate } from '@restaurante/core/inventory';
import {
  CashAlreadyCutError,
  CashClosedDuringSaleError,
  CashCutNotFoundError,
  CashKeyReusedError,
  CashSessionClosedError,
  CashSessionMismatchError,
  CashSessionOpenError,
  CashValidationError,
  CashVersionConflictError,
  DENOMINATIONS,
  PAYMENT_METHOD_MAX_ACTIVE,
  PaymentMethodNotFoundError,
  PaymentMethodProtectedError,
  denominationKey,
  isPaymentMethodCode,
  type CashActor,
  type CashCut,
  type CashCutFigures,
  type CashMovement,
  type CashRepository,
  type CashSession,
  type PaymentMethodRecord,
  type PaymentMethodRepository,
} from '@restaurante/core/sales';
import { toZonedIsoString, type Logger } from '@restaurante/core/shared';

import { ApiHttpError } from '../errors.ts';
import type { AdminAccess, AdminAuth } from './access.ts';
import { idempotencyKey, inventoryBusy, routeId, type Handler, type RouteContext } from './inventory-shared.ts';
import { createResponder, isRecord, validationFailed } from './responses.ts';

/**
 * Caja en `/api/v1/admin/caja` (REQ-F-057, PR 2; DT-T2-20), con las reglas de `core/sales`. Contrato en
 * `packages/contracts/cash.ts`. Orden: sesión (401) -> permiso de la caja (403) -> CSRF en las escrituras (403)
 * -> id (404) -> cuerpo (422) -> dominio (404, 409, 422) -> 503 si la base no responde.
 *
 * Privacidad del corte ciego (DT-T2-17, RN-T2-7): quien solo opera recibe los esquemas de operador, sin el fondo
 * contado, lo esperado ni los totales; el resultado de su Z lleva solo lo contado y la diferencia. El dominio no
 * conoce los roles: lo decide esta capa, y el esquema de respuesta descarta cualquier campo de más.
 * Los logs llevan ids y conteos: nunca importes, conteos, notas ni motivos.
 */

export interface CashRoutes {
  state: Handler;
  open: Handler;
  movements: Handler;
  addMovement: Handler;
  cutX: Handler;
  close: Handler;
  cuts: Handler;
  cut: Handler;
  outOfCut: Handler;
  methods: Handler;
  createMethod: Handler;
  updateMethod: Handler;
  methodHistory: Handler;
  float: Handler;
  setFloat: Handler;
}

export const CASH_BODY_LIMIT = 16 * 1024;
const COUNT_FIELDS = ['pieces', 'otherCents'] as const;

const queryValue = (value: string | string[] | undefined): unknown => (value === undefined || value === '' ? undefined : value);
const actorOf = ({ user }: AdminAuth): CashActor => ({ id: user.id, name: user.displayName });
const canManage = (user: UserRecord): boolean => hasCashPermission(user, 'manage');

/** Campos desconocidos de un conteo (`count.x`): 422 sin escribir nada. */
function unknownCountFields(count: unknown, name: string): Record<string, string> {
  if (!isRecord(count)) return {};
  return Object.fromEntries(Object.keys(count).filter((key) => !(COUNT_FIELDS as readonly string[]).includes(key)).map((key) => [`${name}.${key}`, 'Campo desconocido.']));
}

export function createCashRoutes({ access, cash, methods, timeZone, logger }: { access: AdminAccess; cash: CashRepository; methods: PaymentMethodRepository; timeZone: string; logger: Logger }): CashRoutes {
  const { send, closedBody } = createResponder(logger);
  const iso = (date: Date) => toZonedIsoString(date, timeZone);
  const cutNotFound = () => new ApiHttpError(404, CODES.CASH_CUT_NOT_FOUND, 'Corte no encontrado.');
  const methodNotFound = () => new ApiHttpError(404, CODES.PAYMENT_METHOD_NOT_FOUND, 'Forma de pago no encontrada.');
  const denominations = [...DENOMINATIONS.map((denomination) => ({ key: denominationKey(denomination), kind: denomination.kind, cents: denomination.cents })), { key: 'otras', kind: 'otras' as const, cents: 0 }];

  const methodDto = (method: PaymentMethodRecord): PaymentMethodDto => ({
    code: method.code,
    name: method.name,
    countMode: method.countMode,
    active: method.active,
    position: method.position,
    version: method.version,
    updatedAt: iso(method.updatedAt),
    updatedBy: method.updatedByName,
  });
  const movementDto = (movement: CashMovement): CashMovementDto => ({ id: movement.id, type: movement.type, amountCents: movement.amountCents, reason: movement.reason, at: iso(movement.at), author: movement.actorName });
  const operatorSession = (session: CashSession) => ({ id: session.id, status: session.status, businessDate: session.businessDate, openedAt: iso(session.openedAt), openedBy: session.openedByName });
  const managerSession = (session: CashSession): CashSessionManagerDto => ({
    ...operatorSession(session),
    floatCents: session.floatCents,
    suggestedFloatCents: session.suggestedFloatCents,
    openNote: session.openNote,
    openCount: session.openCount.map((line) => ({ ...line })),
    closedAt: session.closedAt ? iso(session.closedAt) : null,
    closedBy: session.closedByName,
  });
  const figuresDto = (figures: CashCutFigures) => {
    const names = new Map(figures.lines.map((line) => [line.methodCode, line.methodName]));
    return {
      floatCents: figures.floatCents,
      entriesCents: figures.entriesCents,
      withdrawalsCents: figures.withdrawalsCents,
      tipPayoutsCents: figures.tipPayoutsCents,
      saleCount: figures.saleCount,
      cancelledCount: figures.cancelledCount,
      cancelledCents: figures.cancelledCents,
      lines: figures.lines.map(({ methodCode, methodName, countMode, salesCents, tipsCents, expectedCents, countedCents, differenceCents }) => ({ methodCode, methodName, countMode, salesCents, tipsCents, expectedCents, countedCents, differenceCents })),
      breakdown: figures.breakdown.map((row) => ({ business: row.business, actorId: row.actorId, author: row.actorName, methodCode: row.methodCode, methodName: names.get(row.methodCode) ?? row.methodCode, salesCents: row.salesCents, tipsCents: row.tipsCents, saleCount: row.saleCount })),
    };
  };
  /** Resultado del Z para quien lo confirma (RF-T2-9): solo las formas contadas, con lo contado y la diferencia. */
  const resultDto = (session: CashSession, cut: CashCut): CashCutResultDto => ({
    sessionId: cut.sessionId,
    businessDate: session.businessDate,
    closedAt: iso(cut.closedAt),
    closedBy: cut.closedByName,
    lines: cut.lines.flatMap((line) => (line.countedCents === null || line.differenceCents === null ? [] : [{ methodCode: line.methodCode, methodName: line.methodName, countMode: line.countMode, countedCents: line.countedCents, differenceCents: line.differenceCents }])),
  });

  /** Errores de dominio -> 404, 409, 422 y 503. El resto (DatabaseUnavailableError: 503) sigue al manejador central. */
  async function run(ctx: RouteContext, task: () => Promise<void>, notFound: () => ApiHttpError = cutNotFound): Promise<void> {
    try {
      await task();
    } catch (err) {
      if (err instanceof CashValidationError) return validationFailed(ctx, err.fields);
      if (err instanceof CashSessionOpenError) throw new ApiHttpError(409, CODES.CASH_SESSION_OPEN, `Ya hay una caja abierta: la abrió ${err.openedByName} el ${iso(err.openedAt).slice(0, 16).replace('T', ' a las ')}.`);
      if (err instanceof CashSessionClosedError) throw new ApiHttpError(409, CODES.CASH_SESSION_CLOSED, err.message);
      if (err instanceof CashClosedDuringSaleError) throw new ApiHttpError(409, CODES.CASH_CLOSED_DURING_SALE, err.message);
      if (err instanceof CashAlreadyCutError) throw new ApiHttpError(409, CODES.CASH_ALREADY_CUT, err.message);
      if (err instanceof CashSessionMismatchError) throw new ApiHttpError(409, CODES.CASH_SESSION_MISMATCH, err.message);
      if (err instanceof CashKeyReusedError) {
        logger.warn('cash_key_reused', { path: ctx.path });
        throw new ApiHttpError(409, CODES.IDEMPOTENCY_KEY_REUSED, err.message);
      }
      if (err instanceof CashCutNotFoundError || err instanceof PaymentMethodNotFoundError) throw notFound();
      if (err instanceof PaymentMethodProtectedError) throw new ApiHttpError(409, CODES.PAYMENT_METHOD_PROTECTED, err.message);
      if (err instanceof CashVersionConflictError) throw new ApiHttpError(409, CODES.CASH_VERSION_CONFLICT, err.message);
      if (err instanceof InventoryBusyError) throw inventoryBusy(ctx, logger);
      throw err;
    }
  }

  /** Cuerpo cerrado con, si lo hay, un conteo cerrado (`count` o `cash`); null si ya respondió 422. */
  async function body(ctx: RouteContext, allowed: readonly string[], countField?: string): Promise<Record<string, unknown> | null> {
    const input = await closedBody(ctx, allowed, CASH_BODY_LIMIT);
    if (!input) return null;
    const unknown = countField ? unknownCountFields(input[countField], countField) : {};
    if (Object.keys(unknown).length > 0) {
      validationFailed(ctx, unknown);
      return null;
    }
    return input;
  }

  const codeOf = (ctx: RouteContext): string => {
    const { code } = ctx.params;
    if (!isPaymentMethodCode(code)) throw methodNotFound();
    return code;
  };

  async function sendFloat(ctx: RouteContext): Promise<void> {
    const [setting, changes] = await Promise.all([cash.setting(), cash.settingHistory()]);
    send(ctx, cashFloatResponseSchema, {
      setting: { suggestedFloatCents: setting.suggestedFloatCents, version: setting.version, updatedAt: setting.updatedAt ? iso(setting.updatedAt) : null, updatedBy: setting.updatedByName },
      changes: changes.map((change) => ({ id: change.id, beforeCents: change.beforeCents, afterCents: change.afterCents, at: iso(change.at), author: change.actorName })),
    });
  }

  return Object.freeze<CashRoutes>({
    async state(ctx) {
      const auth = await access.cash(ctx, { write: false, permission: 'operate' });
      await run(ctx, async () => {
        const state = await cash.state();
        const common = {
          today: state.today,
          staleSince: state.staleSince,
          suggestedFloatCents: state.setting.suggestedFloatCents,
          denominations,
          countMethods: state.countMethods.map(({ code, name, countMode }) => ({ code, name, countMode })),
        };
        if (canManage(auth.user)) send(ctx, cashStateResponseSchema, { view: 'gestion', ...common, session: state.session ? managerSession(state.session) : null });
        else send(ctx, cashStateResponseSchema, { view: 'operador', ...common, session: state.session ? operatorSession(state.session) : null });
      });
    },

    async open(ctx) {
      const auth = await access.cash(ctx, { write: true, permission: 'operate' });
      const key = idempotencyKey(ctx);
      const input = await body(ctx, ['count', 'note'], 'count');
      if (!input) return;
      await run(ctx, async () => {
        const { session, replayed } = await cash.open(input, actorOf(auth), { requestId: key });
        logger.info(replayed ? 'cash_open_replayed' : 'cash_opened', { sessionId: session.id });
        if (!replayed) ctx.set('Location', cashPaths.state);
        send(ctx, cashOpenResponseSchema, { session: operatorSession(session), replayed }, replayed ? 200 : 201);
      });
    },

    async movements(ctx) {
      await access.cash(ctx, { write: false, permission: 'operate' });
      await run(ctx, async () => send(ctx, cashMovementListResponseSchema, { movements: (await cash.movements()).map(movementDto) }));
    },

    async addMovement(ctx) {
      const auth = await access.cash(ctx, { write: true, permission: 'operate' });
      const key = idempotencyKey(ctx);
      const input = await body(ctx, ['type', 'amountCents', 'reason']);
      if (!input) return;
      await run(ctx, async () => {
        const { movement, replayed } = await cash.addMovement(input, actorOf(auth), { requestId: key });
        logger.info(replayed ? 'cash_movement_replayed' : 'cash_movement_added', { sessionId: movement.sessionId, movementId: movement.id, type: movement.type });
        send(ctx, cashMovementWriteResponseSchema, { movement: movementDto(movement), replayed }, replayed ? 200 : 201);
      });
    },

    async cutX(ctx) {
      await access.cash(ctx, { write: false, permission: 'manage' });
      await run(ctx, async () => {
        const { session, figures, movements } = await cash.cutX();
        send(ctx, cashCutXResponseSchema, { session: managerSession(session), figures: figuresDto(figures), movements: movements.map(movementDto) });
      });
    },

    async close(ctx) {
      const auth = await access.cash(ctx, { write: true, permission: 'operate' });
      const key = idempotencyKey(ctx);
      const input = await body(ctx, ['sessionId', 'cash', 'amounts'], 'cash');
      if (!input) return;
      await run(ctx, async () => {
        const { cut, replayed } = await cash.close(input, actorOf(auth), { requestId: key });
        logger.info(replayed ? 'cash_cut_replayed' : 'cash_cut_closed', { sessionId: cut.sessionId, saleCount: cut.saleCount });
        const { session } = await cash.cut(cut.sessionId);
        if (!replayed) ctx.set('Location', cashPaths.cut(cut.sessionId));
        send(ctx, cashCloseResponseSchema, { result: resultDto(session, cut), replayed }, replayed ? 200 : 201);
      });
    },

    async cuts(ctx) {
      await access.cash(ctx, { write: false, permission: 'manage' });
      await run(ctx, async () => {
        const result = await cash.cuts({ page: queryValue(ctx.query.pagina) });
        send(ctx, cashCutListResponseSchema, {
          cuts: result.items.map(({ session, cut }) => ({
            sessionId: session.id,
            businessDate: session.businessDate,
            openedAt: iso(session.openedAt),
            openedBy: session.openedByName,
            closedAt: iso(cut.closedAt),
            closedBy: cut.closedByName,
            saleCount: cut.saleCount,
            cancelledCount: cut.cancelledCount,
            differences: cut.lines.flatMap((line) => (line.differenceCents === null ? [] : [{ methodName: line.methodName, differenceCents: line.differenceCents }])),
          })),
          page: result.page,
        });
      });
    },

    async cut(ctx) {
      const auth = await access.cash(ctx, { write: false, permission: 'operate' });
      const id = routeId(ctx, cutNotFound);
      await run(ctx, async () => {
        const detail = await cash.cut(id);
        if (!canManage(auth.user)) {
          // PT-7: el Cajero ve solo el resultado del Z que él confirmó, y solo durante la fecha del negocio del cierre.
          if (detail.cut.closedById !== auth.user.id || businessDate(detail.cut.closedAt, timeZone) !== cash.today()) {
            throw new ApiHttpError(403, 'FORBIDDEN_ROLE', 'Solo puedes ver el resultado del corte que confirmaste, el mismo día.');
          }
          send(ctx, cashCutResponseSchema, { view: 'resultado', result: resultDto(detail.session, detail.cut) });
          return;
        }
        const { session, cut, movements, annex } = detail;
        send(ctx, cashCutResponseSchema, {
          view: 'detalle',
          detail: {
            session: managerSession(session),
            cut: { ...figuresDto(cut), closedAt: iso(cut.closedAt), closedBy: cut.closedByName, count: cut.count.map((line) => ({ ...line })) },
            movements: movements.map(movementDto),
            annex: {
              entries: annex.entries.map((entry) => ({
                id: entry.id,
                kind: entry.kind,
                at: iso(entry.at),
                author: entry.actorName,
                sale: { id: entry.sale.id, folio: entry.sale.folio, business: entry.sale.business, soldAt: iso(entry.sale.soldAt), status: entry.sale.status, totalCents: entry.sale.totalCents, tipCents: entry.sale.tipCents, author: entry.sale.actorName },
              })),
              lines: annex.lines.map(({ methodCode, methodName, expectedCents, deltaCents, recalculatedCents }) => ({ methodCode, methodName, expectedCents, deltaCents, recalculatedCents })),
            },
          },
        });
      });
    },

    async outOfCut(ctx) {
      await access.cash(ctx, { write: false, permission: 'manage' });
      await run(ctx, async () => {
        const result = await cash.outOfCut({ page: queryValue(ctx.query.pagina) });
        send(ctx, cashOutOfCutResponseSchema, {
          sales: result.items.map((sale) => ({ id: sale.id, folio: sale.folio, business: sale.business, status: sale.status, soldAt: iso(sale.soldAt), businessDate: sale.businessDate, totalCents: sale.totalCents, tipCents: sale.tipCents, author: sale.actorName })),
          page: result.page,
        });
      });
    },

    async methods(ctx) {
      await access.cash(ctx, { write: false, permission: 'manage' });
      await run(ctx, async () => send(ctx, paymentMethodListResponseSchema, { methods: (await methods.list()).map(methodDto), maxActive: PAYMENT_METHOD_MAX_ACTIVE }));
    },

    async createMethod(ctx) {
      const auth = await access.cash(ctx, { write: true, permission: 'manage' });
      const input = await body(ctx, ['name', 'countMode']);
      if (!input) return;
      await run(ctx, async () => {
        const method = await methods.create(input, actorOf(auth));
        logger.info('payment_method_created', { code: method.code });
        ctx.set('Location', cashPaths.method(method.code));
        send(ctx, paymentMethodWriteResponseSchema, { method: methodDto(method) }, 201);
      });
    },

    async updateMethod(ctx) {
      const auth = await access.cash(ctx, { write: true, permission: 'manage' });
      const code = codeOf(ctx);
      const input = await body(ctx, ['name', 'countMode', 'active', 'version']);
      if (!input) return;
      await run(
        ctx,
        async () => {
          const method = await methods.update(code, input, actorOf(auth));
          logger.info('payment_method_updated', { code: method.code, version: method.version });
          send(ctx, paymentMethodWriteResponseSchema, { method: methodDto(method) });
        },
        methodNotFound,
      );
    },

    async methodHistory(ctx) {
      await access.cash(ctx, { write: false, permission: 'manage' });
      const code = codeOf(ctx);
      await run(
        ctx,
        async () => {
          const [list, changes] = await Promise.all([methods.list(), methods.history(code)]);
          const method = list.find((entry) => entry.code === code);
          if (!method) throw methodNotFound();
          send(ctx, paymentMethodHistoryResponseSchema, {
            method: methodDto(method),
            changes: changes.map((change) => ({
              id: change.id,
              action: change.action,
              nameBefore: change.nameBefore,
              nameAfter: change.nameAfter,
              modeBefore: change.modeBefore,
              modeAfter: change.modeAfter,
              activeBefore: change.activeBefore,
              activeAfter: change.activeAfter,
              at: iso(change.at),
              author: change.actorName,
            })),
          });
        },
        methodNotFound,
      );
    },

    async float(ctx) {
      await access.cash(ctx, { write: false, permission: 'manage' });
      await run(ctx, () => sendFloat(ctx));
    },

    async setFloat(ctx) {
      const auth = await access.cash(ctx, { write: true, permission: 'manage' });
      const input = await body(ctx, ['amountCents', 'version']);
      if (!input) return;
      await run(ctx, async () => {
        const setting = await cash.setSuggestedFloat(input, actorOf(auth));
        logger.info('cash_float_updated', { version: setting.version });
        await sendFloat(ctx);
      });
    },
  });
}
