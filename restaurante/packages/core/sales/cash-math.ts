import type { BusinessId } from '../shared/index.ts';
import { CASH_METHOD, type CashAdjustmentKind, type CashCutBreakdownRow, type CashCutFigures, type CashCutLine, type CashMovementType, type PaymentMethodRecord } from './cash-schema.ts';
import type { SalePayment, SaleStatus } from './sale-schema.ts';

/**
 * Cálculo del corte (REQ-F-057, DT-T2-12): una sola fuente para el X, el Z y el anexo. El store solo devuelve
 * filas; aquí se agregan, así el store en memoria y el de MySQL no pueden dar cifras distintas.
 *
 * - Ventas en una forma = sus pagos − la propina asignada a ella (los pagos suman total + propina, RF-T2-6).
 * - Esperado en efectivo = fondo + pagos en efectivo + entradas − retiros − pagos de propinas (RF-T2-9).
 * - Esperado en las demás formas = sus pagos (ventas + propinas).
 * - Las ventas anuladas no cuentan; se informan su número y su importe (PC-11).
 * - Formas del corte: Efectivo, las activas y las inactivas con cobros en la sesión (PC-12), por posición.
 */

/** Venta de una sesión, tal como la necesita el corte. */
export interface CutSaleRow {
  id: number;
  business: BusinessId;
  actorId: number;
  actorName: string;
  status: SaleStatus;
  totalCents: number;
  tipCents: number;
  tipMethod: string | null;
  payments: SalePayment[];
}

export interface CutMovementRow {
  type: CashMovementType;
  amountCents: number;
}

type MethodInfo = Pick<PaymentMethodRecord, 'code' | 'name' | 'countMode' | 'position' | 'active'>;

function methodOf(methods: ReadonlyMap<string, MethodInfo>, code: string): MethodInfo {
  // Con la llave foránea no hay códigos desconocidos; si apareciera uno, se muestra con su código.
  return methods.get(code) ?? { code, name: code, countMode: 'importe', position: Number.MAX_SAFE_INTEGER, active: false };
}

const sortLines = (lines: CashCutLine[]): CashCutLine[] => lines.sort((a, b) => a.position - b.position || a.methodCode.localeCompare(b.methodCode));

export function computeCut({
  floatCents,
  movements,
  sales,
  methods,
}: {
  floatCents: number;
  movements: readonly CutMovementRow[];
  sales: readonly CutSaleRow[];
  methods: readonly MethodInfo[];
}): CashCutFigures {
  const catalog = new Map(methods.map((method) => [method.code, method]));
  const paid = new Map<string, number>();
  const tips = new Map<string, number>();
  const breakdown = new Map<string, CashCutBreakdownRow>();
  let saleCount = 0;
  let cancelledCount = 0;
  let cancelledCents = 0;
  for (const sale of sales) {
    if (sale.status !== 'vigente') {
      cancelledCount += 1;
      cancelledCents += sale.totalCents;
      continue;
    }
    saleCount += 1;
    if (sale.tipMethod !== null && sale.tipCents > 0) tips.set(sale.tipMethod, (tips.get(sale.tipMethod) ?? 0) + sale.tipCents);
    // O-2: cada venta cuenta una sola vez en el desglose, en la fila de su primera forma de pago;
    // así la suma de las filas de un cajero y negocio es su número de ventas. Los importes van por forma.
    let counted = false;
    for (const payment of sale.payments) {
      paid.set(payment.method, (paid.get(payment.method) ?? 0) + payment.amountCents);
      const tip = sale.tipMethod === payment.method ? sale.tipCents : 0;
      const key = JSON.stringify([sale.business, sale.actorId, payment.method]);
      const row = breakdown.get(key) ?? { business: sale.business, actorId: sale.actorId, actorName: sale.actorName, methodCode: payment.method, salesCents: 0, tipsCents: 0, saleCount: 0 };
      row.salesCents += payment.amountCents - tip;
      row.tipsCents += tip;
      if (!counted) row.saleCount += 1;
      counted = true;
      breakdown.set(key, row);
    }
  }
  const sum = (type: CashMovementType) => movements.filter((movement) => movement.type === type).reduce((total, movement) => total + movement.amountCents, 0);
  const entriesCents = sum('entrada');
  const withdrawalsCents = sum('retiro');
  const tipPayoutsCents = sum('pago_propinas');

  const codes = new Set<string>([CASH_METHOD, ...methods.filter((method) => method.active).map((method) => method.code), ...paid.keys()]);
  const lines = [...codes].map((code): CashCutLine => {
    const method = methodOf(catalog, code);
    const payments = paid.get(code) ?? 0;
    const tipsCents = tips.get(code) ?? 0;
    const expectedCents = code === CASH_METHOD ? floatCents + payments + entriesCents - withdrawalsCents - tipPayoutsCents : payments;
    return { methodCode: code, methodName: method.name, countMode: method.countMode, position: method.position, salesCents: payments - tipsCents, tipsCents, expectedCents, countedCents: null, differenceCents: null };
  });
  return {
    floatCents,
    entriesCents,
    withdrawalsCents,
    tipPayoutsCents,
    saleCount,
    cancelledCount,
    cancelledCents,
    lines: sortLines(lines),
    breakdown: [...breakdown.values()].sort((a, b) => a.business.localeCompare(b.business) || a.actorName.localeCompare(b.actorName) || a.actorId - b.actorId || a.methodCode.localeCompare(b.methodCode)),
  };
}

/** Formas que se cuentan en el Z (D-T2-5): las del corte que no son «sin conteo». */
export const countableLines = (lines: readonly CashCutLine[]): CashCutLine[] => lines.filter((line) => line.countMode !== 'sin_conteo');

/** Lo contado y la diferencia de cada forma que se cuenta; las «sin conteo» quedan en null. */
export function applyCount(lines: readonly CashCutLine[], counted: ReadonlyMap<string, number>): CashCutLine[] {
  return lines.map((line) => {
    if (line.countMode === 'sin_conteo') return { ...line, countedCents: null, differenceCents: null };
    const value = counted.get(line.methodCode) ?? 0;
    return { ...line, countedCents: value, differenceCents: value - line.expectedCents };
  });
}

/** Venta del anexo con el hecho que la trajo. */
export interface AnnexEntry {
  kind: CashAdjustmentKind;
  sale: CutSaleRow;
}

export interface AnnexLine {
  methodCode: string;
  methodName: string;
  /** Esperado guardado en el Z (0 si la forma no estaba en él). */
  expectedCents: number;
  /** Suma de los cambios del anexo. */
  deltaCents: number;
  /** Esperado recalculado (D-T2-9). */
  recalculatedCents: number;
}

/**
 * Esperado recalculado del anexo (DT-T2-11): el esperado guardado más los cambios. Una captura diferida suma sus
 * pagos y una anulación los resta. Las cifras guardadas del Z no cambian.
 */
export function annexLines(lines: readonly CashCutLine[], entries: readonly AnnexEntry[], methods: readonly MethodInfo[]): AnnexLine[] {
  const catalog = new Map(methods.map((method) => [method.code, method]));
  const deltas = new Map<string, number>();
  for (const { kind, sale } of entries) {
    const sign = kind === 'captura_diferida' ? 1 : -1;
    for (const payment of sale.payments) deltas.set(payment.method, (deltas.get(payment.method) ?? 0) + sign * payment.amountCents);
  }
  const result: (AnnexLine & { position: number })[] = lines.map((line) => {
    const deltaCents = deltas.get(line.methodCode) ?? 0;
    return { methodCode: line.methodCode, methodName: line.methodName, position: line.position, expectedCents: line.expectedCents, deltaCents, recalculatedCents: line.expectedCents + deltaCents };
  });
  for (const [code, deltaCents] of deltas) {
    if (result.some((line) => line.methodCode === code)) continue;
    const method = methodOf(catalog, code);
    result.push({ methodCode: code, methodName: method.name, position: method.position, expectedCents: 0, deltaCents, recalculatedCents: deltaCents });
  }
  return result.sort((a, b) => a.position - b.position).map((line) => ({ methodCode: line.methodCode, methodName: line.methodName, expectedCents: line.expectedCents, deltaCents: line.deltaCents, recalculatedCents: line.recalculatedCents }));
}
