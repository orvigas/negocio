import { createHash } from 'node:crypto';

import {
  AlreadyReversedError,
  IdempotencyRaceError,
  InventoryValidationError,
  OCCURRED_ON_WINDOW_DAYS,
  businessDate,
  businessDayStart,
  dayNumber,
  isOutflowItem,
  normalizeAuthor,
  reverseSaleDocumentIn,
  writeSaleDocumentIn,
  type InventoryItem,
  type RecipeVersion,
} from '../inventory/index.ts';
import { getWeekday } from '../schedule/index.ts';
import { BUSINESS, isBusinessId, type BusinessId } from '../shared/index.ts';
import { SaleAlreadyCancelledError, SaleForbiddenError, SaleKeyReusedError, SaleNotFoundError, SalePriceChangedError, SaleValidationError, type SaleFieldErrors } from './errors.ts';
import { planSale, type SaleLinePlan, type SalePlan, type SalePlanRequestLine } from './sale-plan.ts';
import {
  PAYMENT_METHOD_LABELS,
  SALE_LINE_MAX_QUANTITY,
  SALE_MAX_LINES,
  SALE_MAX_PAYMENTS,
  SALE_MAX_TOTAL_CENTS,
  SALE_NOTE_MAX,
  SALE_STATUSES,
  isPaymentMethod,
  type PaymentMethod,
  type Sale,
  type SalePayment,
  type SaleStatus,
  type SaleUnit,
} from './sale-schema.ts';
import { saleUnitsOf } from './sale-units.ts';
import type { PendingLineRow, SalesStore, SalesStoreReader, SalesStoreTx } from './sales-store.ts';

/**
 * Registro de ventas (REQ-F-056, E2 T1): vista previa, registro, consulta, anulación y pendientes.
 *
 * Una venta se registra todo o nada en una transacción del Kardex (RF-4, RF-6, DT-2 y DT-3):
 *   1. valida la entrada sin tocar la base (errores por campo y por línea: `lines.N.campo`, N desde 0);
 *   2. si la clave de envío ya existe, devuelve esa venta (mismo contenido) o SaleKeyReusedError;
 *   3. lee el menú del negocio (precio vigente, RN-1), los enlaces, los artículos y las recetas vigentes (DA-7);
 *   4. bloquea las existencias de los artículos que pueden salir, en orden de id (DT-13), y las vuelve a leer;
 *   5. calcula el descuento (sale-plan.ts) y comprueba el total esperado (DT-7) y los pagos (RN-2);
 *   6. toma el folio (último candado, DT-1), escribe el documento `venta` si hay alguna salida (DT-4) y la venta.
 * Nunca se bloquea una venta por existencias, enlace o receta (RF-5, RN-4).
 *
 * El dominio no conoce los roles: la API decide los permisos y pasa `canManage` (captura diferida, DA-6).
 */

export interface SaleActor {
  id: number;
  name: string;
}

export interface SaleLineInput {
  unitKey?: unknown;
  quantity?: unknown;
  variantItemId?: unknown;
}

export interface SaleInput {
  business?: unknown;
  lines?: unknown;
  payments?: unknown;
  /** Total que vio el cajero en el resumen (DT-7). Obligatorio al registrar. */
  expectedTotalCents?: unknown;
  /** Captura diferida (DA-6): `AAAA-MM-DDTHH:MM` en BUSINESS_TIMEZONE. Solo con `canManage`. */
  soldAt?: unknown;
  lateNote?: unknown;
}

export interface SaleListFilterInput {
  date?: unknown;
  business?: unknown;
  status?: unknown;
  page?: unknown;
}

export interface SalePage {
  date: string;
  sales: Sale[];
  page: { number: number; size: number; total: number };
}

export interface PendingPage {
  from: string;
  to: string;
  rows: PendingLineRow[];
  page: { number: number; size: number; total: number };
}

/** Unidad ofrecida en caja con, si su enlace es a un padre, sus variantes activas (DT-9; solo nombre). */
export interface SaleOptionUnit extends SaleUnit {
  variants: { id: number; name: string }[] | null;
}

export interface SaleOptions {
  business: BusinessId;
  /** Negocio propuesto por el calendario (DT-11). */
  proposedBusiness: BusinessId;
  units: SaleOptionUnit[];
  today: string;
}

export interface SalePreview {
  business: BusinessId;
  plan: SalePlan;
}

export interface SaleResult {
  sale: Sale;
  replayed: boolean;
}

export interface SaleRepository {
  today(): string;
  options(input: { business?: unknown }, actor: SaleActor): Promise<SaleOptions>;
  /** Total, importes y descuento previsto con la receta vigente; no escribe nada. */
  preview(input: SaleInput): Promise<SalePreview>;
  create(input: SaleInput, actor: SaleActor, options: { requestId: unknown; canManage: boolean }): Promise<SaleResult>;
  get(id: number): Promise<Sale>;
  list(filter?: SaleListFilterInput): Promise<SalePage>;
  cancel(id: number, input: { reason?: unknown }, actor: SaleActor): Promise<Sale>;
  pending(filter?: { from?: unknown; to?: unknown; page?: unknown }): Promise<PendingPage>;
}

export const SALE_PAGE_SIZE = 50;
const REQUEST_ID = /^[A-Za-z0-9_-]{16,64}$/;
const LOCAL_DATE_TIME = /^(\d{4}-\d{2}-\d{2})T(\d{2}):(\d{2})$/;

const isBlank = (raw: unknown): boolean => raw === undefined || raw === null || (typeof raw === 'string' && raw.trim() === '');
const isRecord = (raw: unknown): raw is Record<string, unknown> => typeof raw === 'object' && raw !== null && !Array.isArray(raw);

function fail(errors: SaleFieldErrors): void {
  if (Object.keys(errors).length > 0) throw new SaleValidationError(errors);
}

/** Entero positivo (número o texto de dígitos), o null. */
function readPositiveInt(raw: unknown, max: number): number | null {
  const value = typeof raw === 'number' ? raw : typeof raw === 'string' && /^\d{1,10}$/.test(raw.trim()) ? Number(raw.trim()) : Number.NaN;
  return Number.isSafeInteger(value) && value >= 1 && value <= max ? value : null;
}

/** Importe en centavos (1 a SALE_MAX_TOTAL_CENTS); por encima del tope, un mensaje propio (DEF-003). */
function readCents(raw: unknown, field: string, invalid: string, errors: SaleFieldErrors): number | null {
  const value = readPositiveInt(raw, SALE_MAX_TOTAL_CENTS);
  if (value !== null) return value;
  // Un número entero mayor que el tope, también en texto de más de 10 dígitos (observación del QA del PR 1).
  const tooBig = readPositiveInt(raw, Number.MAX_SAFE_INTEGER) !== null || (typeof raw === 'string' && /^\d{11,}$/.test(raw.trim()));
  if (tooBig) errors[field] = `El importe supera el máximo por venta (${pesosText(SALE_MAX_TOTAL_CENTS)}): divide la venta.`;
  else errors[field] = invalid;
  return null;
}

function readText(raw: unknown, max: number, field: string, errors: SaleFieldErrors): string | null {
  if (isBlank(raw)) return null;
  if (typeof raw !== 'string') {
    errors[field] = 'Debe ser texto.';
    return null;
  }
  const text = raw.trim().normalize('NFC');
  if ([...text].length > max) errors[field] = `Máximo ${max} caracteres.`;
  return text;
}

export const pesosText = (cents: number): string => `$${(cents / 100).toFixed(2)}`;

interface ParsedLine {
  index: number;
  unitKey: string;
  quantity: number;
  variantItemId: number | null;
}

interface ParsedSale {
  business: BusinessId;
  lines: ParsedLine[];
  payments: SalePayment[];
  expectedTotalCents: number | null;
  soldAt: Date | null;
  lateNote: string | null;
}

const canonical = (value: unknown): string => JSON.stringify(value, (_key, entry: unknown) => (entry instanceof Date ? entry.toISOString() : entry));
const hashOf = (input: ParsedSale): string => createHash('sha256').update(canonical({ type: 'venta', input })).digest('hex');

export function createSaleRepository({ store, timeZone, now = () => new Date() }: { store: SalesStore; timeZone: string; now?: () => Date }): SaleRepository {
  if (!store) throw new TypeError('createSaleRepository requiere un store');
  if (typeof timeZone !== 'string' || timeZone === '') throw new TypeError('createSaleRepository requiere la zona horaria del negocio');

  const today = (): string => businessDate(now(), timeZone);

  /** Captura diferida (DT-10): hora local del negocio, pasada y dentro de la ventana del Kardex. */
  function readSoldAt(raw: unknown, errors: SaleFieldErrors): Date | null {
    if (isBlank(raw)) return null;
    const match = typeof raw === 'string' ? LOCAL_DATE_TIME.exec(raw.trim()) : null;
    const [, date = '', hours = '', minutes = ''] = match ?? [];
    if (!match || dayNumber(date) === null || Number(hours) > 23 || Number(minutes) > 59) {
      errors.soldAt = 'Escribe la fecha y la hora de la venta.';
      return null;
    }
    const instant = new Date(businessDayStart(date, timeZone).getTime() + (Number(hours) * 60 + Number(minutes)) * 60_000);
    const current = now();
    const days = (dayNumber(businessDate(current, timeZone)) ?? 0) - (dayNumber(date) ?? 0);
    if (instant.getTime() > current.getTime()) errors.soldAt = 'La fecha y hora de la venta no pueden ser futuras.';
    else if (days > OCCURRED_ON_WINDOW_DAYS) errors.soldAt = `La venta puede ser de hasta ${OCCURRED_ON_WINDOW_DAYS} días atrás.`;
    return instant;
  }

  function readLines(raw: unknown, errors: SaleFieldErrors): ParsedLine[] {
    if (!Array.isArray(raw) || raw.length === 0) {
      errors.lines = 'Agrega al menos un producto.';
      return [];
    }
    if (raw.length > SALE_MAX_LINES) {
      errors.lines = `Una venta lleva como máximo ${SALE_MAX_LINES} líneas.`;
      return [];
    }
    return raw.map((entry: unknown, index): ParsedLine => {
      if (!isRecord(entry)) {
        errors[`lines.${index}`] = 'Línea no válida.';
        return { index, unitKey: '', quantity: 0, variantItemId: null };
      }
      const line = entry as SaleLineInput;
      const unitKey = typeof line.unitKey === 'string' && line.unitKey.length <= 64 ? line.unitKey : '';
      if (unitKey === '') errors[`lines.${index}.unit`] = 'Elige un producto.';
      const quantity = readPositiveInt(line.quantity, SALE_LINE_MAX_QUANTITY);
      if (quantity === null) errors[`lines.${index}.quantity`] = `La cantidad debe ser un entero de 1 a ${SALE_LINE_MAX_QUANTITY}.`;
      let variantItemId: number | null = null;
      if (!isBlank(line.variantItemId)) {
        variantItemId = readPositiveInt(line.variantItemId, Number.MAX_SAFE_INTEGER);
        if (variantItemId === null) errors[`lines.${index}.variant`] = 'Elige una variante de la lista.';
      }
      return { index, unitKey, quantity: quantity ?? 0, variantItemId };
    });
  }

  function readPayments(raw: unknown, errors: SaleFieldErrors): SalePayment[] {
    if (!Array.isArray(raw) || raw.length === 0) {
      errors.payments = 'Registra al menos un pago.';
      return [];
    }
    if (raw.length > SALE_MAX_PAYMENTS) {
      errors.payments = `Como máximo ${SALE_MAX_PAYMENTS} pagos, uno por forma de pago.`;
      return [];
    }
    const seen = new Set<PaymentMethod>();
    const payments: SalePayment[] = [];
    for (const [index, entry] of (raw as unknown[]).entries()) {
      const payment = isRecord(entry) ? entry : {};
      if (!isPaymentMethod(payment.method)) errors[`payments.${index}.method`] = 'Elige la forma de pago.';
      else if (seen.has(payment.method)) errors[`payments.${index}.method`] = `Ya hay un pago en ${PAYMENT_METHOD_LABELS[payment.method]}: súmalo en uno solo.`;
      const amountCents = readCents(payment.amountCents, `payments.${index}.amount`, 'Escribe un importe mayor que 0.', errors);
      if (isPaymentMethod(payment.method) && amountCents !== null) {
        seen.add(payment.method);
        payments.push({ method: payment.method, amountCents });
      }
    }
    return payments;
  }

  function readSale(input: SaleInput, mode: 'preview' | 'create', canManage: boolean): ParsedSale {
    const errors: SaleFieldErrors = {};
    if (!isBusinessId(input.business)) errors.business = 'Elige el negocio.';
    const lines = readLines(input.lines, errors);
    const payments = mode === 'create' ? readPayments(input.payments, errors) : [];
    let expectedTotalCents: number | null = null;
    if (mode === 'create') {
      expectedTotalCents = readCents(input.expectedTotalCents, 'expectedTotalCents', 'Falta el total: revisa el resumen de la venta.', errors);
    }
    let soldAt: Date | null = null;
    let lateNote: string | null = null;
    if (mode === 'create' && (!isBlank(input.soldAt) || !isBlank(input.lateNote))) {
      // DA-6: el Cajero siempre registra con la hora actual (la API ya responde 403 antes).
      if (!canManage) throw new SaleForbiddenError('No puedes registrar una venta con otra fecha.');
      soldAt = readSoldAt(input.soldAt, errors);
      if (soldAt === null && !errors.soldAt) errors.soldAt = 'Escribe la fecha y la hora de la venta.';
      lateNote = readText(input.lateNote, SALE_NOTE_MAX, 'lateNote', errors);
      if (lateNote === null && !errors.lateNote) errors.lateNote = 'Escribe por qué se registra con otra fecha.';
    }
    fail(errors);
    return { business: input.business as BusinessId, lines, payments, expectedTotalCents, soldAt, lateNote };
  }

  /** Lee el menú, los enlaces, los artículos y las recetas, bloquea las existencias y calcula el plan. */
  async function planOn(reader: SalesStoreReader, parsed: ParsedSale, lock: SalesStoreTx | null): Promise<SalePlan> {
    const units = new Map(saleUnitsOf(await reader.productsOf(parsed.business), parsed.business).map((unit) => [unit.key, unit]));
    const errors: SaleFieldErrors = {};
    const requested: SalePlanRequestLine[] = [];
    for (const line of parsed.lines) {
      const unit = units.get(line.unitKey);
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

  function replayOf(existing: Sale, hash: string): SaleResult {
    if (existing.requestHash !== hash) throw new SaleKeyReusedError(existing.folio);
    return { sale: existing, replayed: true };
  }

  function proposedBusiness(lastBusiness: BusinessId | null): BusinessId {
    const weekday = getWeekday(now(), timeZone);
    if (weekday === 'Sat' || weekday === 'Sun') return BUSINESS.BIRRIA;
    if (weekday === 'Mon') return lastBusiness ?? BUSINESS.BIRRIA;
    return BUSINESS.MOLOTES;
  }

  function readPage(raw: unknown, errors: SaleFieldErrors): number {
    if (isBlank(raw)) return 1;
    const page = readPositiveInt(raw, 99_999);
    if (page === null) errors.page = 'La página debe ser un entero positivo.';
    return page ?? 1;
  }

  function readDate(raw: unknown, field: string, fallback: string, errors: SaleFieldErrors): string {
    if (isBlank(raw)) return fallback;
    if (typeof raw !== 'string' || dayNumber(raw.trim()) === null) {
      errors[field] = 'Escribe una fecha válida.';
      return fallback;
    }
    return raw.trim();
  }

  return Object.freeze<SaleRepository>({
    today,

    async options(input, actor) {
      const errors: SaleFieldErrors = {};
      if (!isBlank(input.business) && !isBusinessId(input.business)) errors.business = 'Elige el negocio.';
      fail(errors);
      return store.read(async (reader) => {
        const proposed = proposedBusiness(await reader.lastBusinessOf(actor.id));
        const business = isBusinessId(input.business) ? input.business : proposed;
        const units = saleUnitsOf(await reader.productsOf(business), business);
        const links = new Map((await reader.linksByKeys(units.map((unit) => unit.key))).map((link) => [link.unitKey, link]));
        const parents = (await reader.itemsByIds([...new Set([...links.values()].map((link) => link.itemId))])).filter((item) => item.kind === 'parent');
        const variants = new Map<number, { id: number; name: string }[]>();
        for (const parent of parents) {
          variants.set(parent.id, (await reader.listVariants(parent.id)).filter((variant) => variant.active).map((variant) => ({ id: variant.id, name: variant.name })));
        }
        return {
          business,
          proposedBusiness: proposed,
          today: today(),
          units: units.map((unit): SaleOptionUnit => {
            const link = links.get(unit.key);
            return { ...unit, variants: link ? (variants.get(link.itemId) ?? null) : null };
          }),
        };
      });
    },

    async preview(input) {
      const parsed = readSale(input, 'preview', false);
      const plan = await store.read((reader) => planOn(reader, parsed, null));
      return { business: parsed.business, plan };
    },

    async create(input, rawActor, { requestId, canManage }) {
      const author = normalizeAuthor(rawActor);
      if (author.id === null) throw new TypeError('Una venta necesita un usuario');
      const actorId = author.id;
      if (typeof requestId !== 'string' || !REQUEST_ID.test(requestId)) throw new SaleValidationError({ requestId: 'Falta el identificador del envío: recarga la página e inténtalo de nuevo.' });
      const parsed = readSale(input, 'create', canManage);
      const key = `${actorId}:venta:${requestId}`;
      const hash = hashOf(parsed);
      try {
        return await store.saleTransaction(async (tx): Promise<SaleResult> => {
          const existing = await tx.saleByIdempotencyKey(key);
          if (existing) return replayOf(existing, hash);
          const plan = await planOn(tx, parsed, tx);
          if (plan.totalCents !== parsed.expectedTotalCents) throw new SalePriceChangedError(plan.totalCents);
          const paid = parsed.payments.reduce((sum, payment) => sum + payment.amountCents, 0);
          if (paid !== plan.totalCents) {
            const difference = paid - plan.totalCents;
            throw new SaleValidationError({
              payments: `Los pagos suman ${pesosText(paid)} y el total es ${pesosText(plan.totalCents)}: ${difference < 0 ? `faltan ${pesosText(-difference)}` : `sobran ${pesosText(difference)}`}.`,
            });
          }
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
          });
          return { sale, replayed: false };
        });
      } catch (err) {
        if (err instanceof IdempotencyRaceError) {
          const existing = await store.read((reader) => reader.saleByIdempotencyKey(key));
          if (existing) return replayOf(existing, hash);
        }
        // Límites de una salida del Kardex (existencia o valor fuera de rango): dependen de las cantidades.
        if (err instanceof InventoryValidationError) throw new SaleValidationError({ lines: Object.values(err.fields)[0] ?? 'La venta supera lo que se puede guardar: divídela.' });
        throw err;
      }
    },

    async get(id) {
      const sale = await store.read((reader) => reader.saleById(id));
      if (!sale) throw new SaleNotFoundError();
      return sale;
    },

    async list(filter = {}) {
      const errors: SaleFieldErrors = {};
      const date = readDate(filter.date, 'date', today(), errors);
      let business: BusinessId | null = null;
      if (!isBlank(filter.business)) {
        if (isBusinessId(filter.business)) business = filter.business;
        else errors.business = 'Elige un negocio de la lista.';
      }
      let status: SaleStatus | null = null;
      if (!isBlank(filter.status)) {
        if ((SALE_STATUSES as readonly unknown[]).includes(filter.status)) status = filter.status as SaleStatus;
        else errors.status = 'Elige Vigente o Anulada.';
      }
      const page = readPage(filter.page, errors);
      fail(errors);
      const { sales, total } = await store.read((reader) => reader.listSales({ from: date, to: date, business, status, page, pageSize: SALE_PAGE_SIZE }));
      return { date, sales, page: { number: page, size: SALE_PAGE_SIZE, total } };
    },

    async cancel(id, input, rawActor) {
      const author = normalizeAuthor(rawActor);
      if (author.id === null) throw new TypeError('Una anulación necesita un usuario');
      const actorId = author.id;
      const errors: SaleFieldErrors = {};
      const reason = readText(input.reason, SALE_NOTE_MAX, 'reason', errors);
      if (reason === null && !errors.reason) errors.reason = 'Escribe el motivo de la anulación.';
      fail(errors);
      return store.saleTransaction(async (tx) => {
        if (!(await tx.lockSale(id))) throw new SaleNotFoundError();
        const sale = await tx.saleById(id);
        if (!sale) throw new SaleNotFoundError();
        if (sale.status === 'anulada') throw new SaleAlreadyCancelledError();
        const at = now();
        let reversal = null;
        if (sale.documentId !== null) {
          try {
            reversal = await reverseSaleDocumentIn(tx, { documentId: sale.documentId, reason: reason ?? '', occurredOn: today(), author, at });
          } catch (err) {
            if (err instanceof AlreadyReversedError) throw new SaleAlreadyCancelledError();
            throw err;
          }
        }
        if (!(await tx.cancelSale(id, { cancelledAt: at, cancelReason: reason ?? '', cancelledById: actorId, cancelledByName: author.name, cancelDocumentId: reversal?.id ?? null }))) {
          throw new SaleAlreadyCancelledError();
        }
        const saved = await tx.saleById(id);
        if (!saved) throw new SaleNotFoundError();
        return saved;
      });
    },

    async pending(filter = {}) {
      const errors: SaleFieldErrors = {};
      const current = today();
      const from = readDate(filter.from, 'from', current, errors);
      const to = readDate(filter.to, 'to', current, errors);
      if (!errors.from && !errors.to && from > to) errors.to = 'La fecha final no puede ser anterior a la inicial.';
      if (!errors.from && !errors.to && from <= to && (dayNumber(to) ?? 0) - (dayNumber(from) ?? 0) > 366) errors.from = 'Elige como mucho 366 días.';
      const page = readPage(filter.page, errors);
      fail(errors);
      const { rows, total } = await store.read((reader) => reader.pendingLines({ from, to, page, pageSize: SALE_PAGE_SIZE }));
      return { from, to, rows, page: { number: page, size: SALE_PAGE_SIZE, total } };
    },
  });
}
