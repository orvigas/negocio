import { IdempotencyRaceError } from '@restaurante/core/inventory';
import {
  CASH_ADJUSTMENT_KINDS,
  CASH_MOVEMENT_TYPES,
  CASH_SESSION_STATUSES,
  COUNT_MODES,
  DEFAULT_CASH_SETTING,
  DENOMINATION_KINDS,
  PAYMENT_METHOD_CHANGE_ACTIONS,
  SALE_STATUSES,
  defaultPaymentMethods,
  paymentMethodNameKey,
  type CashAdjustmentKind,
  type CashCountLine,
  type CashCut,
  type CashMovement,
  type CashMovementType,
  type CashSession,
  type CashSessionStatus,
  type CountMode,
  type CutSaleRow,
  type DenominationKind,
  type PaymentMethodChange,
  type PaymentMethodChangeAction,
  type PaymentMethodRecord,
  type SaleStatus,
  type SalesStoreReader,
  type SalesStoreTx,
} from '@restaurante/core/sales';

import { isUniqueViolation } from './errors.ts';
import { fromDateColumn, toDateColumn } from './prisma-kardex.ts';
import type { Prisma } from './generated/prisma/client.ts';

/**
 * Caja sobre Prisma/MySQL (REQ-F-057, E2 T2). La usan las transacciones de `prisma-sales-store.ts`: la venta, la
 * anulación y el anexo comparten transacción (DT-T2-22).
 *
 * - Una sola sesión abierta: `open_slot` (1 abierta, NULL cerrada) con índice único (DT-T2-5).
 * - Candados de la sesión con `SELECT … FOR SHARE` (venta, movimiento, anulación) y `FOR UPDATE` (Z) (DT-T2-8).
 * - Movimientos, conteos, el Z y su anexo solo se insertan (`npm run lint` lo impone).
 * - El catálogo y el fondo se crean si faltan (la migración los siembra; las pruebas vacían las tablas).
 * - Sumas en BIGINT (RT-9), leídas como número (caben de sobra en un entero seguro).
 */

type Tx = Prisma.TransactionClient;
type CashReader = Pick<
  SalesStoreReader,
  | 'paymentMethods'
  | 'paymentMethodHistory'
  | 'cashSetting'
  | 'cashSettingHistory'
  | 'openCashSession'
  | 'cashSessionById'
  | 'cashSessionByIdempotencyKey'
  | 'closedCashSessionAt'
  | 'cashMovements'
  | 'cashMovementByIdempotencyKey'
  | 'cutSales'
  | 'cashCut'
  | 'cashCutByIdempotencyKey'
  | 'listCashCuts'
  | 'cashAdjustments'
>;
type CashTx = Pick<
  SalesStoreTx,
  | 'ensurePaymentMethods'
  | 'insertPaymentMethod'
  | 'updatePaymentMethod'
  | 'addPaymentMethodChange'
  | 'saveCashSetting'
  | 'addCashSettingChange'
  | 'lockCashSession'
  | 'insertCashSession'
  | 'insertCashMovement'
  | 'closeCashSession'
  | 'insertCashCut'
  | 'insertCashAdjustment'
>;

const SETTING_ID = 1;
const SESSION_INCLUDE = { countLines: { where: { stage: 'apertura' }, orderBy: { position: 'asc' } } } as const satisfies Prisma.CashSessionInclude;
const CUT_INCLUDE = {
  lines: { orderBy: [{ position: 'asc' }, { methodCode: 'asc' }] },
  breakdown: { orderBy: [{ business: 'asc' }, { actorName: 'asc' }, { actorId: 'asc' }, { methodCode: 'asc' }] },
  session: { include: { countLines: { where: { stage: 'corte' }, orderBy: { position: 'asc' } } } },
} as const satisfies Prisma.CashCutInclude;
const CUT_SALE_SELECT = {
  id: true,
  folio: true,
  soldAt: true,
  business: true,
  actorId: true,
  actorName: true,
  status: true,
  totalCents: true,
  tipCents: true,
  tipMethod: true,
  payments: { orderBy: { position: 'asc' }, select: { method: true, amountCents: true } },
} as const satisfies Prisma.SaleSelect;

type SessionRow = Prisma.CashSessionGetPayload<{ include: typeof SESSION_INCLUDE }>;
type CutRow = Prisma.CashCutGetPayload<{ include: typeof CUT_INCLUDE }>;
type CutSaleSelected = Prisma.SaleGetPayload<{ select: typeof CUT_SALE_SELECT }>;
type CountLineRow = Prisma.CashCountLineGetPayload<object>;

function oneOf<T extends string>(list: readonly T[], value: string, fallback: T): T {
  return (list as readonly string[]).includes(value) ? (value as T) : fallback;
}
const toNumber = (value: bigint): number => Number(value);
const nullableNumber = (value: bigint | null): number | null => (value === null ? null : Number(value));

const toMethod = (row: Prisma.PaymentMethodGetPayload<object>): PaymentMethodRecord => ({
  code: row.code,
  name: row.name,
  countMode: oneOf<CountMode>(COUNT_MODES, row.countMode, 'importe'),
  active: row.active,
  position: row.position,
  version: row.version,
  createdAt: row.createdAt,
  updatedAt: row.updatedAt,
  updatedById: row.updatedById,
  updatedByName: row.updatedByName,
});

const toMethodChange = (row: Prisma.PaymentMethodChangeGetPayload<object>): PaymentMethodChange => ({
  id: row.id,
  methodCode: row.methodCode,
  action: oneOf<PaymentMethodChangeAction>(PAYMENT_METHOD_CHANGE_ACTIONS, row.action, 'cambiar'),
  nameBefore: row.nameBefore,
  nameAfter: row.nameAfter,
  modeBefore: row.modeBefore === null ? null : oneOf<CountMode>(COUNT_MODES, row.modeBefore, 'importe'),
  modeAfter: oneOf<CountMode>(COUNT_MODES, row.modeAfter, 'importe'),
  activeBefore: row.activeBefore,
  activeAfter: row.activeAfter,
  at: row.at,
  actorId: row.actorId,
  actorName: row.actorName,
});

const toCountLine = (row: CountLineRow): CashCountLine => ({
  kind: oneOf<DenominationKind>(DENOMINATION_KINDS, row.kind, 'otras'),
  denominationCents: row.denominationCents,
  pieces: row.pieces,
  amountCents: toNumber(row.amountCents),
});

const countLinesData = (lines: readonly CashCountLine[], stage: 'apertura' | 'corte') =>
  lines.map((line, index) => ({ stage, position: index + 1, kind: line.kind, denominationCents: line.denominationCents, pieces: line.pieces, amountCents: BigInt(line.amountCents) }));

function toSession(row: Omit<SessionRow, 'countLines'>, countLines: readonly CountLineRow[]): CashSession {
  return {
    id: row.id,
    status: oneOf<CashSessionStatus>(CASH_SESSION_STATUSES, row.status, 'cerrada'),
    businessDate: fromDateColumn(row.businessDate),
    openedAt: row.openedAt,
    openedById: row.openedById,
    openedByName: row.openedByName,
    floatCents: toNumber(row.floatCents),
    suggestedFloatCents: row.suggestedFloatCents,
    openNote: row.openNote,
    openCount: countLines.map(toCountLine),
    idempotencyKey: row.idempotencyKey,
    requestHash: row.requestHash,
    closedAt: row.closedAt,
    closedById: row.closedById,
    closedByName: row.closedByName,
  };
}

const toMovement = (row: Prisma.CashMovementGetPayload<object>): CashMovement => ({
  id: row.id,
  sessionId: row.sessionId,
  type: oneOf<CashMovementType>(CASH_MOVEMENT_TYPES, row.type, 'entrada'),
  amountCents: row.amountCents,
  reason: row.reason,
  at: row.at,
  actorId: row.actorId,
  actorName: row.actorName,
  idempotencyKey: row.idempotencyKey,
  requestHash: row.requestHash,
});

function toCut(row: CutRow): CashCut {
  return {
    sessionId: row.sessionId,
    closedAt: row.closedAt,
    closedById: row.closedById,
    closedByName: row.closedByName,
    idempotencyKey: row.idempotencyKey,
    requestHash: row.requestHash,
    floatCents: toNumber(row.floatCents),
    entriesCents: toNumber(row.entriesCents),
    withdrawalsCents: toNumber(row.withdrawalsCents),
    tipPayoutsCents: toNumber(row.tipPayoutsCents),
    saleCount: row.saleCount,
    cancelledCount: row.cancelledCount,
    cancelledCents: toNumber(row.cancelledCents),
    lines: row.lines.map((line) => ({
      methodCode: line.methodCode,
      methodName: line.methodName,
      countMode: oneOf<CountMode>(COUNT_MODES, line.countMode, 'importe'),
      position: line.position,
      salesCents: toNumber(line.salesCents),
      tipsCents: toNumber(line.tipsCents),
      expectedCents: toNumber(line.expectedCents),
      countedCents: nullableNumber(line.countedCents),
      differenceCents: nullableNumber(line.differenceCents),
    })),
    breakdown: row.breakdown.map((entry) => ({
      business: entry.business,
      actorId: entry.actorId,
      actorName: entry.actorName,
      methodCode: entry.methodCode,
      salesCents: toNumber(entry.salesCents),
      tipsCents: toNumber(entry.tipsCents),
      saleCount: entry.saleCount,
    })),
    count: row.session.countLines.map(toCountLine),
  };
}

const toCutSale = (row: CutSaleSelected): CutSaleRow & { folio: number; soldAt: Date } => ({
  id: row.id,
  folio: row.folio,
  soldAt: row.soldAt,
  business: row.business,
  actorId: row.actorId,
  actorName: row.actorName,
  status: oneOf<SaleStatus>(SALE_STATUSES, row.status, 'vigente'),
  totalCents: row.totalCents,
  tipCents: row.tipCents,
  tipMethod: row.tipMethod,
  payments: row.payments.map((payment) => ({ method: payment.method, amountCents: payment.amountCents })),
});

async function sessionWhere(client: Tx, where: Prisma.CashSessionWhereUniqueInput): Promise<CashSession | null> {
  const row = await client.cashSession.findUnique({ where, include: SESSION_INCLUDE });
  return row ? toSession(row, row.countLines) : null;
}

export function cashReaderOn(client: Tx): CashReader {
  return {
    async paymentMethods() {
      const rows = await client.paymentMethod.findMany({ orderBy: [{ position: 'asc' }, { code: 'asc' }] });
      return rows.length === 0 ? defaultPaymentMethods(new Date(0)) : rows.map(toMethod);
    },
    async paymentMethodHistory(code) {
      return (await client.paymentMethodChange.findMany({ where: { methodCode: code }, orderBy: { id: 'desc' } })).map(toMethodChange);
    },
    async cashSetting() {
      const row = await client.cashSetting.findUnique({ where: { id: SETTING_ID } });
      return row
        ? { suggestedFloatCents: row.suggestedFloatCents, version: row.version, updatedAt: row.updatedAt, updatedById: row.updatedById, updatedByName: row.updatedByName }
        : { ...DEFAULT_CASH_SETTING };
    },
    async cashSettingHistory() {
      return client.cashSettingChange.findMany({ orderBy: { id: 'desc' } });
    },
    openCashSession: () => sessionWhere(client, { openSlot: 1 }),
    cashSessionById: (id) => sessionWhere(client, { id }),
    cashSessionByIdempotencyKey: (key) => sessionWhere(client, { idempotencyKey: key }),
    async closedCashSessionAt(instant) {
      const row = await client.cashSession.findFirst({ where: { status: 'cerrada', openedAt: { lte: instant }, closedAt: { gt: instant } }, include: SESSION_INCLUDE, orderBy: { id: 'desc' } });
      return row ? toSession(row, row.countLines) : null;
    },
    async cashMovements(sessionId) {
      return (await client.cashMovement.findMany({ where: { sessionId }, orderBy: { id: 'asc' } })).map(toMovement);
    },
    async cashMovementByIdempotencyKey(key) {
      const row = await client.cashMovement.findUnique({ where: { idempotencyKey: key } });
      return row ? toMovement(row) : null;
    },
    async cutSales(sessionId) {
      const rows = await client.sale.findMany({ where: { cashSessionId: sessionId, cashAssignment: 'sesion' }, select: CUT_SALE_SELECT, orderBy: { id: 'asc' } });
      return rows.map((row): CutSaleRow => {
        const sale = toCutSale(row);
        return { id: sale.id, business: sale.business, actorId: sale.actorId, actorName: sale.actorName, status: sale.status, totalCents: sale.totalCents, tipCents: sale.tipCents, tipMethod: sale.tipMethod, payments: sale.payments };
      });
    },
    async cashCut(sessionId) {
      const row = await client.cashCut.findUnique({ where: { sessionId }, include: CUT_INCLUDE });
      return row ? toCut(row) : null;
    },
    async cashCutByIdempotencyKey(key) {
      const row = await client.cashCut.findUnique({ where: { idempotencyKey: key }, include: CUT_INCLUDE });
      return row ? toCut(row) : null;
    },
    async listCashCuts({ page, pageSize }) {
      const [rows, total] = await Promise.all([
        client.cashCut.findMany({ include: { ...CUT_INCLUDE, session: { include: { countLines: { orderBy: [{ stage: 'asc' }, { position: 'asc' }] } } } }, orderBy: { sessionId: 'desc' }, skip: (page - 1) * pageSize, take: pageSize }),
        client.cashCut.count(),
      ]);
      return {
        cuts: rows.map((row) => {
          const corte = row.session.countLines.filter((line) => line.stage === 'corte');
          const apertura = row.session.countLines.filter((line) => line.stage === 'apertura');
          return { cut: toCut({ ...row, session: { ...row.session, countLines: corte } }), session: toSession(row.session, apertura) };
        }),
        total,
      };
    },
    async cashAdjustments(sessionId) {
      const rows = await client.cashCutAdjustment.findMany({ where: { sessionId }, orderBy: { id: 'asc' }, include: { sale: { select: CUT_SALE_SELECT } } });
      return rows.map((row) => ({
        id: row.id,
        sessionId: row.sessionId,
        saleId: row.saleId,
        kind: oneOf<CashAdjustmentKind>(CASH_ADJUSTMENT_KINDS, row.kind, 'anulacion'),
        at: row.at,
        actorId: row.actorId,
        actorName: row.actorName,
        sale: toCutSale(row.sale),
      }));
    },
  };
}

async function insertOnce<T>(task: () => Promise<T>): Promise<T> {
  try {
    return await task();
  } catch (err) {
    if (isUniqueViolation(err)) throw new IdempotencyRaceError();
    throw err;
  }
}

export function cashTxOn(tx: Tx): CashTx {
  return {
    async ensurePaymentMethods({ lock }) {
      const read = async () => {
        if (lock) await tx.$queryRaw`SELECT code FROM payment_method FOR UPDATE`;
        return tx.paymentMethod.findMany({ orderBy: [{ position: 'asc' }, { code: 'asc' }] });
      };
      let rows = await read();
      if (rows.length === 0) {
        await tx.paymentMethod.createMany({
          data: defaultPaymentMethods(new Date()).map((method) => ({ ...method, nameKey: paymentMethodNameKey(method.name) })),
          skipDuplicates: true,
        });
        rows = await read();
      }
      return rows.map(toMethod);
    },
    async insertPaymentMethod(method) {
      await insertOnce(() => tx.paymentMethod.create({ data: { ...method, nameKey: paymentMethodNameKey(method.name) } }));
    },
    async updatePaymentMethod(method, expectedVersion) {
      const { count } = await tx.paymentMethod.updateMany({
        where: { code: method.code, version: expectedVersion },
        data: {
          name: method.name,
          nameKey: paymentMethodNameKey(method.name),
          countMode: method.countMode,
          active: method.active,
          version: method.version,
          updatedAt: method.updatedAt,
          updatedById: method.updatedById,
          updatedByName: method.updatedByName,
        },
      });
      return count === 1;
    },
    async addPaymentMethodChange(change) {
      await tx.paymentMethodChange.create({ data: change });
    },
    async saveCashSetting(setting, expectedVersion) {
      const data = { suggestedFloatCents: setting.suggestedFloatCents, version: setting.version, updatedAt: setting.updatedAt, updatedById: setting.updatedById, updatedByName: setting.updatedByName };
      const { count } = await tx.cashSetting.updateMany({ where: { id: SETTING_ID, version: expectedVersion }, data });
      if (count === 1) return true;
      // Sin fila (pruebas que vacían las tablas): vale $0 con versión 1.
      if (expectedVersion !== DEFAULT_CASH_SETTING.version || (await tx.cashSetting.count()) > 0) return false;
      try {
        await tx.cashSetting.create({ data: { id: SETTING_ID, ...data } });
        return true;
      } catch (err) {
        if (isUniqueViolation(err)) return false;
        throw err;
      }
    },
    async addCashSettingChange(change) {
      await tx.cashSettingChange.create({ data: change });
    },
    async lockCashSession(id, mode) {
      const rows =
        mode === 'update'
          ? await tx.$queryRaw<{ status: string }[]>`SELECT status FROM cash_session WHERE id = ${id} FOR UPDATE`
          : await tx.$queryRaw<{ status: string }[]>`SELECT status FROM cash_session WHERE id = ${id} FOR SHARE`;
      const status = rows[0]?.status;
      return status === undefined ? null : oneOf<CashSessionStatus>(CASH_SESSION_STATUSES, status, 'cerrada');
    },
    async insertCashSession(session) {
      const row = await insertOnce(() =>
        tx.cashSession.create({
          data: {
            status: session.status,
            openSlot: 1,
            businessDate: toDateColumn(session.businessDate),
            openedAt: session.openedAt,
            openedById: session.openedById,
            openedByName: session.openedByName,
            floatCents: BigInt(session.floatCents),
            suggestedFloatCents: session.suggestedFloatCents,
            openNote: session.openNote,
            idempotencyKey: session.idempotencyKey,
            requestHash: session.requestHash,
            countLines: { create: countLinesData(session.openCount, 'apertura') },
          },
          include: SESSION_INCLUDE,
        }),
      );
      return toSession(row, row.countLines);
    },
    async insertCashMovement(movement) {
      return toMovement(await insertOnce(() => tx.cashMovement.create({ data: movement })));
    },
    async closeCashSession(id, close) {
      const { count } = await tx.cashSession.updateMany({ where: { id, status: 'abierta' }, data: { status: 'cerrada', openSlot: null, ...close } });
      return count === 1;
    },
    async insertCashCut(cut) {
      await insertOnce(() =>
        tx.cashCut.create({
          data: {
            sessionId: cut.sessionId,
            closedAt: cut.closedAt,
            closedById: cut.closedById,
            closedByName: cut.closedByName,
            idempotencyKey: cut.idempotencyKey,
            requestHash: cut.requestHash,
            floatCents: BigInt(cut.floatCents),
            entriesCents: BigInt(cut.entriesCents),
            withdrawalsCents: BigInt(cut.withdrawalsCents),
            tipPayoutsCents: BigInt(cut.tipPayoutsCents),
            saleCount: cut.saleCount,
            cancelledCount: cut.cancelledCount,
            cancelledCents: BigInt(cut.cancelledCents),
            lines: {
              create: cut.lines.map((line) => ({
                methodCode: line.methodCode,
                position: line.position,
                methodName: line.methodName,
                countMode: line.countMode,
                salesCents: BigInt(line.salesCents),
                tipsCents: BigInt(line.tipsCents),
                expectedCents: BigInt(line.expectedCents),
                countedCents: line.countedCents === null ? null : BigInt(line.countedCents),
                differenceCents: line.differenceCents === null ? null : BigInt(line.differenceCents),
              })),
            },
            breakdown: {
              create: cut.breakdown.map((entry) => ({
                business: entry.business,
                actorId: entry.actorId,
                actorName: entry.actorName,
                methodCode: entry.methodCode,
                salesCents: BigInt(entry.salesCents),
                tipsCents: BigInt(entry.tipsCents),
                saleCount: entry.saleCount,
              })),
            },
          },
        }),
      );
      await tx.cashCountLine.createMany({ data: countLinesData(cut.count, 'corte').map((line) => ({ ...line, sessionId: cut.sessionId })) });
    },
    async insertCashAdjustment(adjustment) {
      await tx.cashCutAdjustment.create({ data: adjustment });
    },
  };
}
