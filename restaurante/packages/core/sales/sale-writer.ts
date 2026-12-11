import { InventoryValidationError, businessDate, isOutflowItem, writeSaleDocumentIn, type InventoryItem, type RecipeVersion } from '../inventory/index.ts';
import { getWeekday } from '../schedule/index.ts';
import { BUSINESS, type BusinessId } from '../shared/index.ts';
import { PAYMENT_METHOD_MAX_ACTIVE, isPaymentMethodCode, type CashAssignment, type PaymentMethodRecord } from './cash-schema.ts';
import { CashClosedDuringSaleError, CashSessionClosedError, SalePriceChangedError, SaleValidationError, type SaleFieldErrors } from './errors.ts';
import { planSale, type SaleLinePlan, type SalePlan, type SalePlanRequestLine } from './sale-plan.ts';
import { SALE_MAX_TOTAL_CENTS, type Sale, type SalePayment, type SaleTabRef, type SaleUnit } from './sale-schema.ts';
import { saleUnitsOf } from './sale-units.ts';
import type { SalesStoreReader, SalesStoreTx } from './sales-store.ts';

/**
 * Escritor común de una venta (REQ-F-058, DT-2 de este ticket): la venta directa de T1 y T2 (`create`) y el
 * cobro del comensal de una cuenta (`chargeDiner`) escriben su venta con `writeSaleIn`, dentro de una
 * transacción de venta ya abierta:
 *   1. comprueba las formas de pago contra las activas (DT-T2-3);
 *   2. toma el candado compartido de la sesión de caja (`placeSale`, DT-T2-8 y PC-9);
 *   3. resuelve las unidades (del menú o congeladas de la cuenta), lee enlaces y recetas vigentes, bloquea las
 *      existencias en orden y calcula el plan (`planOn`, RF-4 y DA-7);
 *   4. comprueba el total esperado (DT-7, solo la venta directa) y los pagos con la propina (RF-T2-6);
 *   5. toma el folio (último candado, DT-1), escribe el documento `venta` y la venta.
 * Solo cambia de dónde salen las unidades (`UnitSource`): el resto es idéntico para las dos.
 */

export const isBlank = (raw: unknown): boolean => raw === undefined || raw === null || (typeof raw === 'string' && raw.trim() === '');
export const isRecord = (raw: unknown): raw is Record<string, unknown> => typeof raw === 'object' && raw !== null && !Array.isArray(raw);

export function fail(errors: SaleFieldErrors): void {
  if (Object.keys(errors).length > 0) throw new SaleValidationError(errors);
}

/** Entero positivo (número o texto de dígitos), o null. */
export function readPositiveInt(raw: unknown, max: number): number | null {
  const value = typeof raw === 'number' ? raw : typeof raw === 'string' && /^\d{1,10}$/.test(raw.trim()) ? Number(raw.trim()) : Number.NaN;
  return Number.isSafeInteger(value) && value >= 1 && value <= max ? value : null;
}

/** Identificador de un envío (clave de idempotencia): el formulario lo genera una vez. */
export const SUBMISSION_ID = /^[A-Za-z0-9_-]{16,64}$/;

export const pesosText = (cents: number): string => `$${(cents / 100).toFixed(2)}`;

/** Importe en centavos (1 a SALE_MAX_TOTAL_CENTS); por encima del tope, un mensaje propio (DEF-003). */
export function readCents(raw: unknown, field: string, invalid: string, errors: SaleFieldErrors): number | null {
  const value = readPositiveInt(raw, SALE_MAX_TOTAL_CENTS);
  if (value !== null) return value;
  // Un número entero mayor que el tope, también en texto de más de 10 dígitos (observación del QA del PR 1).
  const tooBig = readPositiveInt(raw, Number.MAX_SAFE_INTEGER) !== null || (typeof raw === 'string' && /^\d{11,}$/.test(raw.trim()));
  if (tooBig) errors[field] = `El importe supera el máximo por venta (${pesosText(SALE_MAX_TOTAL_CENTS)}): divide la venta.`;
  else errors[field] = invalid;
  return null;
}

export function readText(raw: unknown, max: number, field: string, errors: SaleFieldErrors): string | null {
  if (isBlank(raw)) return null;
  if (typeof raw !== 'string') {
    errors[field] = 'Debe ser texto.';
    return null;
  }
  const text = raw.trim().normalize('NFC');
  if ([...text].length > max) errors[field] = `Máximo ${max} caracteres.`;
  return text;
}

export interface ParsedLine {
  /** Posición en la petición (venta directa) o id de la línea de la cuenta: errores `lines.N.campo`. */
  index: number;
  unitKey: string;
  quantity: number;
  variantItemId: number | null;
}

export interface ParsedSale {
  business: BusinessId;
  lines: ParsedLine[];
  payments: SalePayment[];
  /** Total que vio el cajero (DT-7); null en el cobro de un comensal, cuyo precio está congelado. */
  expectedTotalCents: number | null;
  soldAt: Date | null;
  lateNote: string | null;
  tipCents: number;
  tipMethod: string | null;
  tipConfirmed: boolean;
}

export type TipFields = Pick<ParsedSale, 'tipCents' | 'tipMethod' | 'tipConfirmed'>;

/** Pagos (DT-T2-3): de 1 a PAYMENT_METHOD_MAX_ACTIVE; las formas activas se comprueban en la transacción. */
export function readPayments(raw: unknown, errors: SaleFieldErrors): SalePayment[] {
  if (!Array.isArray(raw) || raw.length === 0) {
    errors.payments = 'Registra al menos un pago.';
    return [];
  }
  if (raw.length > PAYMENT_METHOD_MAX_ACTIVE) {
    errors.payments = `Como máximo ${PAYMENT_METHOD_MAX_ACTIVE} pagos, uno por forma de pago.`;
    return [];
  }
  const payments: SalePayment[] = [];
  for (const [index, entry] of (raw as unknown[]).entries()) {
    const payment = isRecord(entry) ? entry : {};
    if (!isPaymentMethodCode(payment.method)) errors[`payments.${index}.method`] = 'Elige la forma de pago.';
    const amountCents = readCents(payment.amountCents, `payments.${index}.amount`, 'Escribe un importe mayor que 0.', errors);
    if (isPaymentMethodCode(payment.method) && amountCents !== null) payments.push({ method: payment.method, amountCents });
  }
  return payments;
}

/** Propina opcional (RF-T2-6): importe ≥ 0 y la forma en que se deja; 0 equivale a sin propina. */
export function readTip(input: { tip?: unknown; tipConfirmed?: unknown }, errors: SaleFieldErrors): TipFields {
  const tipConfirmed = input.tipConfirmed === true;
  if (!isBlank(input.tipConfirmed) && typeof input.tipConfirmed !== 'boolean') errors.tipConfirmed = 'Debe ser sí o no.';
  if (isBlank(input.tip)) return { tipCents: 0, tipMethod: null, tipConfirmed };
  if (!isRecord(input.tip)) {
    errors.tip = 'Propina no válida.';
    return { tipCents: 0, tipMethod: null, tipConfirmed };
  }
  const raw = input.tip.amountCents;
  const zero = raw === 0 || (typeof raw === 'string' && /^0+$/.test(raw.trim()));
  const amount = zero ? 0 : readCents(raw, 'tip.amount', 'Escribe una propina de 0 o más.', errors);
  if (amount === 0) return { tipCents: 0, tipMethod: null, tipConfirmed };
  if (!isPaymentMethodCode(input.tip.method)) {
    errors['tip.method'] = 'Elige con qué forma de pago se deja la propina.';
    return { tipCents: 0, tipMethod: null, tipConfirmed };
  }
  return { tipCents: amount ?? 0, tipMethod: input.tip.method, tipConfirmed };
}

/** DT-T2-3: cada pago es de una forma activa y distinta de las demás. */
function checkPayments(parsed: ParsedSale, methods: readonly PaymentMethodRecord[]): void {
  const active = new Map(methods.filter((method) => method.active).map((method) => [method.code, method]));
  const errors: SaleFieldErrors = {};
  const seen = new Set<string>();
  for (const [index, payment] of parsed.payments.entries()) {
    const method = active.get(payment.method);
    if (!method) errors[`payments.${index}.method`] = 'Esa forma de pago no existe o no está activa: elige otra.';
    else if (seen.has(payment.method)) errors[`payments.${index}.method`] = `Ya hay un pago en ${method.name}: súmalo en uno solo.`;
    seen.add(payment.method);
  }
  fail(errors);
}

/** RF-T2-6, PT-4 y PC-6: los pagos suman total + propina; la propina va en una forma pagada y no la supera. */
function checkTotals(parsed: ParsedSale, totalCents: number, methods: readonly PaymentMethodRecord[]): void {
  const paid = parsed.payments.reduce((sum, payment) => sum + payment.amountCents, 0);
  const due = totalCents + parsed.tipCents;
  if (paid !== due) {
    const difference = paid - due;
    const what = parsed.tipCents > 0 ? `el total más la propina es ${pesosText(due)}` : `el total es ${pesosText(totalCents)}`;
    throw new SaleValidationError({ payments: `Los pagos suman ${pesosText(paid)} y ${what}: ${difference < 0 ? `faltan ${pesosText(-difference)}` : `sobran ${pesosText(difference)}`}.` });
  }
  if (parsed.tipMethod === null) return;
  const payment = parsed.payments.find((entry) => entry.method === parsed.tipMethod);
  const name = methods.find((method) => method.code === parsed.tipMethod)?.name ?? parsed.tipMethod;
  if (!payment) throw new SaleValidationError({ 'tip.method': 'La propina tiene que ir en una de las formas de pago de la venta.' });
  if (parsed.tipCents > payment.amountCents) {
    throw new SaleValidationError({ 'tip.amount': `La propina en ${name} (${pesosText(parsed.tipCents)}) supera el pago en ${name} (${pesosText(payment.amountCents)}).` });
  }
  if (parsed.tipCents > totalCents && !parsed.tipConfirmed) {
    throw new SaleValidationError({ tipConfirmed: `La propina (${pesosText(parsed.tipCents)}) es mayor que el total de la venta (${pesosText(totalCents)}): confirma que es correcta.` });
  }
}

/** Negocio propuesto (DT-11): sábado y domingo Birria; lunes, el último del usuario; de martes a viernes Molotes. */
export function proposedBusinessAt(instant: Date, timeZone: string, lastBusiness: BusinessId | null): BusinessId {
  const weekday = getWeekday(instant, timeZone);
  if (weekday === 'Sat' || weekday === 'Sun') return BUSINESS.BIRRIA;
  if (weekday === 'Mon') return lastBusiness ?? BUSINESS.BIRRIA;
  return BUSINESS.MOLOTES;
}

/** Límites de una salida del Kardex (existencia o valor fuera de rango): dependen de las cantidades. */
export function saleLimitError(err: unknown): unknown {
  if (err instanceof InventoryValidationError) return new SaleValidationError({ lines: Object.values(err.fields)[0] ?? 'La venta supera lo que se puede guardar: divídela.' });
  return err;
}

/**
 * De dónde salen las unidades de la venta: del menú vigente (venta directa, precio de hoy; RN-1) o de las líneas
 * de la cuenta, con el precio congelado al agregarlas (D-58-7), indexadas por el `index` de cada línea.
 */
export type UnitSource = { kind: 'menu' } | { kind: 'cuenta'; units: ReadonlyMap<number, SaleUnit> };
export const MENU_UNITS: UnitSource = Object.freeze({ kind: 'menu' });

export interface SaleWrite {
  parsed: ParsedSale;
  key: string;
  hash: string;
  author: { id: number | null; name: string };
  actorId: number;
  source: UnitSource;
  /** Cuenta, comensal y mesas del cobro (REQ-F-058); null en la venta directa. */
  tab: SaleTabRef | null;
}

interface CashPlacement {
  sessionId: number | null;
  assignment: CashAssignment | null;
  /** La venta cae en un Z cerrado: deja su registro en el anexo. */
  annex: boolean;
}
const NO_CASH: CashPlacement = { sessionId: null, assignment: null, annex: false };

export interface SaleWriter {
  /** Lee unidades, enlaces, artículos y recetas; con `lock`, bloquea las existencias. Calcula el plan. */
  planOn(reader: SalesStoreReader, parsed: ParsedSale, lock: SalesStoreTx | null, source: UnitSource): Promise<SalePlan>;
  /** Pasos 1 a 5 dentro de una transacción de venta ya abierta (la clave de envío se comprueba antes). */
  writeSaleIn(tx: SalesStoreTx, write: SaleWrite): Promise<Sale>;
}

export function createSaleWriter({ timeZone, now, cashRequired }: { timeZone: string; now: () => Date; cashRequired: boolean }): SaleWriter {
  /**
   * Sesión de la venta (DT-T2-7 a DT-T2-10). Toma el candado compartido de la sesión antes del plan, de modo que
   * un Z (exclusivo) espera a esta venta o esta venta lo ve cerrado.
   */
  async function placeSale(tx: SalesStoreTx, soldAt: Date | null): Promise<CashPlacement> {
    const open = await tx.openCashSession();
    if (soldAt === null) {
      if (open && (await tx.lockCashSession(open.id, 'share')) === 'abierta') return { sessionId: open.id, assignment: 'sesion', annex: false };
      if (!cashRequired) return NO_CASH;
      throw open ? new CashClosedDuringSaleError() : new CashSessionClosedError();
    }
    // Captura diferida (PC-8): la sesión abierta, el periodo de un Z cerrado o «Fuera de corte».
    if (open && soldAt.getTime() >= open.openedAt.getTime() && (await tx.lockCashSession(open.id, 'share')) === 'abierta') {
      return { sessionId: open.id, assignment: 'sesion', annex: false };
    }
    const closed = await tx.closedCashSessionAt(soldAt);
    if (closed) return { sessionId: closed.id, assignment: 'anexo', annex: true };
    // PT-1: mientras la caja no se exige, una venta sin sesión es «anterior a la caja».
    return cashRequired ? { sessionId: null, assignment: 'fuera_de_corte', annex: false } : NO_CASH;
  }

  async function planOn(reader: SalesStoreReader, parsed: ParsedSale, lock: SalesStoreTx | null, source: UnitSource): Promise<SalePlan> {
    const menu = source.kind === 'menu' ? new Map(saleUnitsOf(await reader.productsOf(parsed.business), parsed.business).map((unit) => [unit.key, unit])) : null;
    const errors: SaleFieldErrors = {};
    const requested: SalePlanRequestLine[] = [];
    for (const line of parsed.lines) {
      const unit = source.kind === 'menu' ? menu?.get(line.unitKey) : source.units.get(line.index);
      if (!unit) errors[`lines.${line.index}.unit`] = 'Ese producto ya no se vende en este negocio: quítalo de la venta.';
      else requested.push({ index: line.index, unit, quantity: line.quantity, variantItemId: line.variantItemId });
    }
    fail(errors);
    const links = new Map((await reader.linksByKeys([...new Set(requested.map((line) => line.unit.key))])).map((link) => [link.unitKey, link]));
    const firstIds = [...new Set([...[...links.values()].map((link) => link.itemId), ...requested.flatMap((line) => (line.variantItemId === null ? [] : [line.variantItemId]))])];
    const first = await reader.itemsByIds(firstIds);
    const recipes = new Map<number, RecipeVersion | null>();
    for (const item of first) {
      if (item.type === 'compuesto' && item.kind !== 'parent') recipes.set(item.id, (await reader.recipeVersions(item.id)).find((version) => version.validTo === null) ?? null);
    }
    const ingredientIds = [...recipes.values()].flatMap((version) => version?.lines.map((line) => line.ingredientId) ?? []);
    const allIds = [...new Set([...firstIds, ...ingredientIds])];
    const before = new Map(first.map((item) => [item.id, item]));
    for (const item of await reader.itemsByIds(ingredientIds.filter((id) => !before.has(id)))) before.set(item.id, item);
    // RN-T3-11: las existencias se bloquean antes de leer lo que puede cambiar (inventariable y activo).
    const stockIds = allIds.filter((id) => isOutflowItem(before.get(id))).sort((a, b) => a - b);
    if (lock) await lock.lockStock(stockIds);
    const items = new Map<number, InventoryItem>((lock ? await reader.itemsByIds(allIds) : [...before.values()]).map((item) => [item.id, item]));
    const stocks = await reader.stockRows(stockIds);
    const result = planSale({ lines: requested, links, items, recipes, stocks });
    if ('errors' in result) throw new SaleValidationError(result.errors);
    return result.plan;
  }

  async function writeSaleIn(tx: SalesStoreTx, { parsed, key, hash, author, actorId, source, tab }: SaleWrite): Promise<Sale> {
    const methods = await tx.ensurePaymentMethods({ lock: false });
    checkPayments(parsed, methods);
    // DT-T2-8: la sesión (candado compartido) antes que las existencias y el folio.
    const placement = await placeSale(tx, parsed.soldAt);
    const plan = await planOn(tx, parsed, tx, source);
    if (parsed.expectedTotalCents !== null && plan.totalCents !== parsed.expectedTotalCents) throw new SalePriceChangedError(plan.totalCents);
    checkTotals(parsed, plan.totalCents, methods);
    const at = now();
    const soldAt = parsed.soldAt ?? at;
    const date = businessDate(soldAt, timeZone);
    // DT-1: el folio es el último candado; quien lo tiene ya no espera a nadie.
    const folio = await tx.nextFolio();
    const stockOutflows = plan.outflows.filter((outflow) => outflow.inventoriable);
    const document =
      stockOutflows.length === 0
        ? null
        : await writeSaleDocumentIn(tx, {
            occurredOn: date,
            reference: `V-${folio}`,
            note: parsed.lateNote,
            outflows: stockOutflows,
            costIncomplete: plan.costIncomplete,
            idempotencyKey: key,
            requestHash: hash,
            author,
            at,
          });
    const sale = await tx.insertSale({
      folio,
      business: parsed.business,
      status: 'vigente',
      soldAt,
      recordedAt: at,
      businessDate: date,
      totalCents: plan.totalCents,
      costTotal: plan.costTotal,
      costIncomplete: plan.costIncomplete,
      noDiscount: plan.noDiscount,
      lateNote: parsed.lateNote,
      documentId: document?.id ?? null,
      idempotencyKey: key,
      requestHash: hash,
      actorId,
      actorName: author.name,
      cancelledAt: null,
      cancelReason: null,
      cancelledById: null,
      cancelledByName: null,
      cancelDocumentId: null,
      lines: plan.lines.map((line: SaleLinePlan, position) => ({
        line: position + 1,
        productId: line.unit.productId,
        unitKey: line.unit.key,
        productName: line.unit.productName,
        unitLabel: line.unit.label,
        unitPriceCents: line.unit.priceCents,
        quantity: line.quantity,
        amountCents: line.amountCents,
        itemId: line.itemId,
        linkQuantity: line.linkQuantity,
        variantItemId: line.noDiscountReason === null ? line.variantItemId : null,
        recipeVersionId: line.recipeVersionId,
        costValue: line.noDiscountReason === null ? line.costValue : null,
        costIncomplete: line.costIncomplete,
        noDiscountReason: line.noDiscountReason,
      })),
      payments: parsed.payments,
      tipCents: parsed.tipCents,
      tipMethod: parsed.tipMethod,
      cashSessionId: placement.sessionId,
      cashAssignment: placement.assignment,
      tab,
    });
    if (placement.annex && placement.sessionId !== null) {
      await tx.insertCashAdjustment({ sessionId: placement.sessionId, saleId: sale.id, kind: 'captura_diferida', at, actorId, actorName: author.name });
    }
    return sale;
  }

  return Object.freeze({ planOn, writeSaleIn });
}
