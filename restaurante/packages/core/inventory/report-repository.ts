import { addDays, businessDate, businessDayStart } from './business-date.ts';
import type { InventoryCategory } from './category-schema.ts';
import { divideRounded } from './decimal.ts';
import { InventoryValidationError, ItemNotFoundError, type FieldErrors } from './errors.ts';
import type { InventoryStore, InventoryStoreReader } from './inventory-store.ts';
import type { InventoryItem } from './item-schema.ts';
import { stockValue } from './kardex-math.ts';
import { stockTotals, valuedStock, type StockPage } from './kardex-repository.ts';
import { KARDEX_PAGE_SIZE, MOVEMENT_TYPES, stockItemProblem, type KardexDocument, type KardexMovement } from './kardex-schema.ts';
import { readDateRange, readValuationDate, type DateRange } from './report-schema.ts';
import type { Supplier } from './supplier-schema.ts';
import { readId } from './text.ts';

/**
 * Reportes del inventario (REQ-F-053, T5), solo lectura (RN-T5-7) y solo para administradores y gerentes
 * (RN-T5-10; lo impone la API). Las cifras salen de los movimientos del Kardex (RN-T5-3), nunca del total del
 * documento; cada valor que se muestra se redondea una vez a 2 decimales y los subtotales y totales son la suma
 * de esos valores (DT-T3-8, P-T1-2). Fechas en días de BUSINESS_TIMEZONE (RN-T5-1):
 *
 * - Kardex filtrable y valorización: fecha de registro. «Al cierre del día X» = antes de las 00:00 de X + 1.
 * - Compras y evolución de precios: fecha del hecho.
 *
 * El «último movimiento» de un artículo se decide por su orden de registro (id y seq), no por el reloj (R-2).
 */

export interface ReportPage {
  number: number;
  size: number;
  total: number;
}

export interface ReportOptions {
  /** Artículos que llevan existencias (activos e inactivos), por nombre. */
  items: InventoryItem[];
  categories: InventoryCategory[];
  suppliers: Supplier[];
  /** Usuarios que registraron documentos. */
  authors: { id: number; name: string }[];
  /** «Hoy» en BUSINESS_TIMEZONE. */
  today: string;
}

export interface KardexReportFilterInput {
  from?: unknown;
  to?: unknown;
  itemId?: unknown;
  categoryId?: unknown;
  type?: unknown;
  actorId?: unknown;
  documentId?: unknown;
  page?: unknown;
}

export interface KardexReportLine extends KardexMovement {
  itemName: string;
  baseUnit: string | null;
  /** Fecha del hecho de su documento. */
  occurredOn: string;
  /** Entrada de un lote marcado «Costo incompleto» (RN-T5-5). */
  costIncomplete: boolean;
}

export interface KardexReport {
  range: DateRange;
  lines: KardexReportLine[];
  page: ReportPage;
  /** Con un solo artículo filtrado (RF-T5-2): existencia al inicio y al final del periodo. */
  balance: { item: InventoryItem; opening: bigint; closing: bigint } | null;
}

export interface ValuationEntry {
  item: InventoryItem;
  categoryName: string;
  quantity: bigint;
  avgCost: bigint | null;
  /** Escala 2; null sin costo. */
  value: bigint | null;
  negative: boolean;
  noCost: boolean;
}

export interface ValuationGroup {
  /** Id de la categoría (texto) o tipo de artículo. */
  key: string;
  name: string;
  count: number;
  positiveValue: bigint;
  negativeValue: bigint;
  noCostCount: number;
}

export interface ValuationReport {
  /** null: la valorización actual; si no, el día pasado al cierre del cual se calcula. */
  date: string | null;
  today: string;
  entries: ValuationEntry[];
  /** Agrupadas por la categoría y el tipo actuales del artículo (P-T1-3). */
  byCategory: ValuationGroup[];
  byType: ValuationGroup[];
  totals: StockPage['totals'];
  page: ReportPage;
}

export interface PurchaseReportFilterInput {
  from?: unknown;
  to?: unknown;
  supplierId?: unknown;
  itemId?: unknown;
  page?: unknown;
}

export interface PurchaseRow {
  document: KardexDocument;
  supplierName: string | null;
  /** Σ de los importes de sus líneas, escala 2 (RN-T5-3). */
  amount: bigint;
  reversed: boolean;
}

export interface PurchaseReport {
  range: DateRange;
  rows: PurchaseRow[];
  page: ReportPage;
}

export interface PriceHistoryEntry {
  documentId: number;
  occurredOn: string;
  supplierName: string | null;
  /** En la unidad base (escala 3). */
  quantity: bigint;
  /** Costo por unidad base (escala 4). */
  unitCost: bigint | null;
  reversed: boolean;
  /** Frente a la compra vigente anterior del artículo (aunque quede fuera del rango); null si no hay. */
  variation: { amount: bigint; percent: bigint | null } | null;
}

export interface PriceHistoryReport {
  item: InventoryItem;
  range: DateRange;
  entries: PriceHistoryEntry[];
}

export interface ReportRepository {
  options(): Promise<ReportOptions>;
  kardex(filter?: KardexReportFilterInput): Promise<KardexReport>;
  valuation(filter?: { date?: unknown; page?: unknown }): Promise<ValuationReport>;
  purchases(filter?: PurchaseReportFilterInput): Promise<PurchaseReport>;
  /** ItemNotFoundError si el artículo no existe o no lleva existencias. */
  priceHistory(itemId: number, filter?: { from?: unknown; to?: unknown }): Promise<PriceHistoryReport>;
}

const isBlank = (raw: unknown): boolean => raw === undefined || raw === null || (typeof raw === 'string' && raw.trim() === '');

function fail(errors: FieldErrors): void {
  if (Object.keys(errors).length > 0) throw new InventoryValidationError(errors);
}

/** Id opcional de un filtro: vacío es null; otro valor que no es un id, error en su campo. */
function readOptionalId(raw: unknown, field: string, message: string, errors: FieldErrors): number | null {
  if (isBlank(raw)) return null;
  const id = readId(raw);
  if (id === null) errors[field] = message;
  return id;
}

function readPage(raw: unknown, errors: FieldErrors): number {
  if (isBlank(raw)) return 1;
  const page = readId(raw);
  if (page === null || page > 99_999) {
    errors.page = 'La página debe ser un entero positivo.';
    return 1;
  }
  return page;
}

const holdsStock = (item: InventoryItem): boolean => stockItemProblem(item, true) === null;
const byName = (a: { name: string; id: number }, b: { name: string; id: number }): number => a.name.localeCompare(b.name, 'es') || a.id - b.id;
const pageOf = <T>(all: readonly T[], page: number): T[] => all.slice((page - 1) * KARDEX_PAGE_SIZE, page * KARDEX_PAGE_SIZE);

/** Subtotales por clave (DT-T3-8): suma de los valores ya redondeados de cada fila. */
function groupBy(entries: readonly ValuationEntry[], keyOf: (entry: ValuationEntry) => [string, string]): ValuationGroup[] {
  const groups = new Map<string, ValuationGroup>();
  for (const entry of entries) {
    const [key, name] = keyOf(entry);
    const group = groups.get(key) ?? { key, name, count: 0, positiveValue: 0n, negativeValue: 0n, noCostCount: 0 };
    group.count += 1;
    const totals = stockTotals([entry]);
    group.positiveValue += totals.positiveValue;
    group.negativeValue += totals.negativeValue;
    group.noCostCount += totals.noCostCount;
    groups.set(key, group);
  }
  return [...groups.values()].sort((a, b) => a.name.localeCompare(b.name, 'es') || a.key.localeCompare(b.key));
}

export function createReportRepository({ store, timeZone, now = () => new Date() }: { store: InventoryStore; timeZone: string; now?: () => Date }): ReportRepository {
  if (!store) throw new TypeError('createReportRepository requiere un store');
  if (typeof timeZone !== 'string' || timeZone === '') throw new TypeError('createReportRepository requiere la zona horaria del negocio');

  const today = (): string => businessDate(now(), timeZone);
  /** Instante en que termina el día `date` (las 00:00 del día siguiente, hora del negocio). */
  const endOf = (date: string): Date => businessDayStart(addDays(date, 1), timeZone);

  async function supplierNames(reader: InventoryStoreReader): Promise<Map<number, string>> {
    return new Map((await reader.listSuppliers('all')).map((supplier) => [supplier.id, supplier.name]));
  }

  return Object.freeze<ReportRepository>({
    options() {
      return store.read(async (reader) => {
        const [stock, categories, suppliers, authors] = await Promise.all([reader.allStock(), reader.listCategories(), reader.listSuppliers('all'), reader.documentAuthors()]);
        const items = (await reader.itemsByIds(stock.map((row) => row.itemId))).filter(holdsStock).sort(byName);
        return { items, categories, suppliers, authors: authors.sort(byName), today: today() };
      });
    },

    async kardex(filter = {}) {
      const errors: FieldErrors = {};
      const range = readDateRange(filter, today(), errors);
      const itemId = readOptionalId(filter.itemId, 'itemId', 'Elige un artículo de la lista.', errors);
      const categoryId = readOptionalId(filter.categoryId, 'categoryId', 'Elige una categoría de la lista.', errors);
      const type = isBlank(filter.type) ? null : filter.type;
      if (type !== null && !(MOVEMENT_TYPES as readonly unknown[]).includes(type)) errors.type = 'Elige un tipo de la lista.';
      const actorId = readOptionalId(filter.actorId, 'actorId', 'Elige un usuario de la lista.', errors);
      const documentId = readOptionalId(filter.documentId, 'documentId', 'Escribe el número del documento (un entero positivo).', errors);
      const page = readPage(filter.page, errors);
      fail(errors);
      return store.read(async (reader) => {
        // CA-12: un id que no existe es un error en su campo, sin datos parciales.
        const [item, category, authors, document] = await Promise.all([
          itemId === null ? null : reader.getItem(itemId),
          categoryId === null ? null : reader.getCategory(categoryId),
          actorId === null ? [] : reader.documentAuthors(),
          documentId === null ? null : reader.documentById(documentId),
        ]);
        if (itemId !== null && (!item || !holdsStock(item))) errors.itemId = 'El artículo no existe o no lleva existencias.';
        if (categoryId !== null && !category) errors.categoryId = 'La categoría no existe.';
        if (actorId !== null && !authors.some((author) => author.id === actorId)) errors.actorId = 'Ese usuario no registró documentos.';
        if (documentId !== null && !document) errors.documentId = `No existe el documento #${documentId}.`;
        fail(errors);
        const from = businessDayStart(range.from, timeZone);
        const to = endOf(range.to);
        const result = await reader.reportMovements({ from, to, itemId, categoryId, type: type as string | null, actorId, documentId, page, pageSize: KARDEX_PAGE_SIZE });
        const [items, documents] = await Promise.all([
          reader.itemsByIds([...new Set(result.movements.map((movement) => movement.itemId))]),
          reader.documentsByIds([...new Set(result.movements.map((movement) => movement.documentId))]),
        ]);
        const itemById = new Map(items.map((entry) => [entry.id, entry]));
        const documentById = new Map(documents.map((entry) => [entry.id, entry]));
        const lines = result.movements.map((movement): KardexReportLine => {
          const owner = documentById.get(movement.documentId);
          return {
            ...movement,
            itemName: itemById.get(movement.itemId)?.name ?? '',
            baseUnit: itemById.get(movement.itemId)?.baseUnit ?? null,
            occurredOn: owner?.occurredOn ?? businessDate(movement.recordedAt, timeZone),
            costIncomplete: movement.quantity > 0n && owner?.costIncomplete === true,
          };
        });
        let balance: KardexReport['balance'] = null;
        if (item) {
          const [before, until] = await Promise.all([reader.lastMovementsBefore(from, [item.id]), reader.lastMovementsBefore(to, [item.id])]);
          balance = { item, opening: before[0]?.balanceAfter ?? 0n, closing: until[0]?.balanceAfter ?? 0n };
        }
        return { range, lines, page: { number: page, size: KARDEX_PAGE_SIZE, total: result.total }, balance };
      });
    },

    async valuation(filter = {}) {
      const errors: FieldErrors = {};
      const current = today();
      const date = readValuationDate(filter.date, current, errors);
      const page = readPage(filter.page, errors);
      fail(errors);
      return store.read(async (reader) => {
        let entries: ValuationEntry[];
        if (date === null) {
          entries = await valuedStock(reader);
        } else {
          // CA-5: existencia y CPP del último movimiento registrado hasta el cierre del día.
          const [last, categories] = await Promise.all([reader.lastMovementsBefore(endOf(date), null), reader.listCategories()]);
          const items = new Map((await reader.itemsByIds(last.map((movement) => movement.itemId))).map((item) => [item.id, item]));
          const categoryNames = new Map(categories.map((category) => [category.id, category.name]));
          entries = [];
          for (const movement of last) {
            const item = items.get(movement.itemId);
            if (!item || item.kind === 'parent' || (!item.active && movement.balanceAfter === 0n)) continue;
            const avgCost = movement.avgCostAfter;
            entries.push({
              item,
              categoryName: categoryNames.get(item.categoryId) ?? '',
              quantity: movement.balanceAfter,
              avgCost,
              value: avgCost === null ? null : stockValue(movement.balanceAfter, avgCost),
              negative: movement.balanceAfter < 0n,
              noCost: avgCost === null,
            });
          }
          entries.sort((a, b) => byName(a.item, b.item));
        }
        return {
          date,
          today: current,
          entries: pageOf(entries, page),
          byCategory: groupBy(entries, (entry) => [String(entry.item.categoryId), entry.categoryName]),
          byType: groupBy(entries, (entry) => [entry.item.type, entry.item.type]),
          totals: stockTotals(entries),
          page: { number: page, size: KARDEX_PAGE_SIZE, total: entries.length },
        };
      });
    },

    async purchases(filter = {}) {
      const errors: FieldErrors = {};
      const range = readDateRange(filter, today(), errors);
      const supplierId = readOptionalId(filter.supplierId, 'supplierId', 'Elige un proveedor de la lista.', errors);
      const itemId = readOptionalId(filter.itemId, 'itemId', 'Elige un artículo de la lista.', errors);
      const page = readPage(filter.page, errors);
      fail(errors);
      return store.read(async (reader) => {
        const [supplier, item] = await Promise.all([supplierId === null ? null : reader.getSupplier(supplierId), itemId === null ? null : reader.getItem(itemId)]);
        if (supplierId !== null && !supplier) errors.supplierId = 'El proveedor no existe.';
        if (itemId !== null && (!item || !holdsStock(item))) errors.itemId = 'El artículo no existe o no lleva existencias.';
        fail(errors);
        const result = await reader.listPurchases({ from: range.from, to: range.to, supplierId, itemId, page, pageSize: KARDEX_PAGE_SIZE });
        const [totals, names] = await Promise.all([reader.documentLineTotals(result.documents.map((document) => document.id)), supplierNames(reader)]);
        return {
          range,
          rows: result.documents.map((document) => ({
            document,
            supplierName: document.supplierId === null ? null : (names.get(document.supplierId) ?? null),
            amount: divideRounded(totals.get(document.id) ?? 0n, 100n),
            reversed: document.reversedById !== null,
          })),
          page: { number: page, size: KARDEX_PAGE_SIZE, total: result.total },
        };
      });
    },

    async priceHistory(itemId, filter = {}) {
      const errors: FieldErrors = {};
      const range = readDateRange(filter, today(), errors);
      fail(errors);
      return store.read(async (reader) => {
        const item = await reader.getItem(itemId);
        if (!item || !holdsStock(item)) throw new ItemNotFoundError();
        const [purchases, names] = await Promise.all([reader.itemPurchases(itemId), supplierNames(reader)]);
        // Orden cronológico: fecha del hecho y después orden de registro.
        purchases.sort((a, b) => a.document.occurredOn.localeCompare(b.document.occurredOn) || a.movement.id - b.movement.id);
        const entries: PriceHistoryEntry[] = [];
        let previous: bigint | null = null;
        for (const { movement, document } of purchases) {
          const reversed = document.reversedById !== null;
          const unitCost = movement.unitCost;
          let variation: PriceHistoryEntry['variation'] = null;
          // CA-6: una compra revertida se muestra marcada y no cuenta para la variación.
          if (!reversed && unitCost !== null) {
            if (previous !== null) variation = { amount: unitCost - previous, percent: previous === 0n ? null : divideRounded((unitCost - previous) * 10_000n, previous) };
            previous = unitCost;
          }
          if (document.occurredOn < range.from || document.occurredOn > range.to) continue;
          entries.push({
            documentId: document.id,
            occurredOn: document.occurredOn,
            supplierName: document.supplierId === null ? null : (names.get(document.supplierId) ?? null),
            quantity: movement.quantity,
            unitCost,
            reversed,
            variation,
          });
        }
        return { item, range, entries };
      });
    },
  });
}
