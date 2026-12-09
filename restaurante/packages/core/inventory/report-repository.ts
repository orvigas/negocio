import { addDays, businessDate, businessDayStart } from './business-date.ts';
import type { InventoryCategory } from './category-schema.ts';
import { COST_INTEGER_DIGITS, COST_SCALE, divideRounded, parseDecimal } from './decimal.ts';
import { InventoryValidationError, ItemNotFoundError, type FieldErrors } from './errors.ts';
import type { InventoryStore, InventoryStoreReader, MovementSumQuery } from './inventory-store.ts';
import { ITEM_TYPES, type InventoryItem, type ItemType } from './item-schema.ts';
import { stockValue } from './kardex-math.ts';
import { stockTotals, valuedStock, type StockPage } from './kardex-repository.ts';
import { KARDEX_PAGE_SIZE, MOVEMENT_TYPES, WASTE_REASONS, stockItemProblem, type KardexDocument, type KardexMovement } from './kardex-schema.ts';
import { createCostCalculator, type RecipeCost } from './recipe-cost.ts';
import { loadCostCatalog } from './recipe-repository.ts';
import type { RecipeVersion } from './recipe-schema.ts';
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

export interface WasteReportFilterInput {
  from?: unknown;
  to?: unknown;
  itemId?: unknown;
  categoryId?: unknown;
  reason?: unknown;
  actorId?: unknown;
}

/** Cantidad perdida (positiva, escala 3), valor al costo de salida (escala 2, redondeado una vez) y líneas sin costo. */
export interface ReportAmount {
  quantity: bigint;
  value: bigint;
  noCostLines: number;
  /** Líneas sumadas; si todas son sin costo, el valor se muestra «Sin costo», nunca 0 (RN-T5-5, DEF-003). */
  lines: number;
}

export interface WasteRow extends ReportAmount {
  reason: string;
  item: InventoryItem;
}

export interface WasteReport {
  range: DateRange;
  /** Por motivo (orden de WASTE_REASONS) y, dentro, por artículo. */
  rows: WasteRow[];
  /** Subtotales por motivo: suma de sus filas (P-T1-2). */
  byReason: { reason: string; count: number; value: bigint; noCostLines: number; lines: number }[];
  /** Valor por artículo: suma de sus filas. */
  byItem: { item: InventoryItem; value: bigint; noCostLines: number; lines: number }[];
  total: { value: bigint; noCostLines: number; lines: number };
}

export interface ConsumptionRow {
  item: InventoryItem;
  /** Salidas por lote (ingredientes; la entrada del Intermedio no cuenta). */
  production: ReportAmount;
  waste: ReportAmount;
  internalUse: ReportAmount;
  /** Ajustes y conteos, netos con signo (positivo: entró). Aparte del total. */
  differences: ReportAmount;
  /** Salidas por venta (REQ-F-056, RF-10 y CA-15): movimientos `venta` menos sus reversiones. */
  sale: ReportAmount;
  /** Producción + merma + consumo interno + venta. */
  total: ReportAmount;
  /** No lleva existencias: nunca tiene movimientos (consumo 0, con nota). */
  nonInventoriable: boolean;
}

export interface ConsumptionReport {
  range: DateRange;
  rows: ConsumptionRow[];
  totals: { production: ReportAmount; waste: ReportAmount; internalUse: ReportAmount; sale: ReportAmount; differences: ReportAmount; total: ReportAmount };
}

/** Tipos que lista el escandallo (RF-T5-8): los Compuestos y, con el filtro, los Intermedios. */
export const COST_SHEET_TYPES: readonly ItemType[] = Object.freeze(['compuesto', 'intermedio']);

export interface CostSheetEntry {
  /** Nombre actual; tipo, costo de referencia e inventariable, los de la fecha (DT-T5-10). */
  item: InventoryItem;
  version: RecipeVersion;
  cost: RecipeCost;
}

export interface CostSheetPage {
  /** null: hoy (el camino de la pantalla de la receta). */
  date: string | null;
  type: ItemType;
  entries: CostSheetEntry[];
  page: { number: number; size: number; total: number };
}

export interface CostSheetDetail {
  date: string | null;
  item: InventoryItem;
  /** null: no tenía receta vigente en esa fecha. */
  current: { version: RecipeVersion; cost: RecipeCost } | null;
  /** Ingredientes de la versión, con su nombre y unidad actuales. */
  ingredients: InventoryItem[];
}

export interface ReportRepository {
  options(): Promise<ReportOptions>;
  kardex(filter?: KardexReportFilterInput): Promise<KardexReport>;
  valuation(filter?: { date?: unknown; page?: unknown }): Promise<ValuationReport>;
  purchases(filter?: PurchaseReportFilterInput): Promise<PurchaseReport>;
  /** ItemNotFoundError si el artículo no existe o no lleva existencias. */
  priceHistory(itemId: number, filter?: { from?: unknown; to?: unknown }): Promise<PriceHistoryReport>;
  /** Mermas (RF-T5-5) por fecha del hecho, por motivo y artículo. */
  waste(filter?: WasteReportFilterInput): Promise<WasteReport>;
  /** Consumo de los insumos clave (RF-T5-6) por fecha del hecho, en columnas por tipo (DT-T5-8). */
  consumption(filter?: { from?: unknown; to?: unknown; categoryId?: unknown }): Promise<ConsumptionReport>;
  /** Escandallos (RF-T5-8): recetas vigentes hoy o al cierre de un día pasado, con su costo (RN-T5-6). */
  costSheets(filter?: { date?: unknown; type?: unknown; page?: unknown }): Promise<CostSheetPage>;
  /** Escandallo de un artículo, por ingrediente, hoy o al cierre de un día pasado. */
  costSheet(itemId: number, filter?: { date?: unknown }): Promise<CostSheetDetail>;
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

const ZERO: ReportAmount = Object.freeze({ quantity: 0n, value: 0n, noCostLines: 0, lines: 0 });
const addAmounts = (a: ReportAmount, b: ReportAmount): ReportAmount => ({ quantity: a.quantity + b.quantity, value: a.value + b.value, noCostLines: a.noCostLines + b.noCostLines, lines: a.lines + b.lines });

/** Suma exacta con signo por artículo: cantidad, valor (escala 4; el signo es el de la cantidad del movimiento) y líneas sin costo. */
type SignedSums = Map<number, { quantity: bigint; value: bigint; noCostLines: number; lines: number }>;

/**
 * Movimientos de un tipo de documento en el periodo, con sus reversiones (RN-T5-4: en su propio periodo y con
 * signo contrario, bajo el tipo y en la columna del movimiento revertido; DEF-002). `line_total` no lleva signo: se lo da la cantidad del movimiento.
 */
async function signedSums(reader: InventoryStoreReader, base: Omit<MovementSumQuery, 'reversed' | 'sign'>, signs: readonly ('negative' | 'positive')[]): Promise<SignedSums> {
  const result: SignedSums = new Map();
  const parts = await Promise.all(
    [false, true].flatMap((reversed) => signs.map(async (sign) => ({ sign, reversed, rows: await reader.sumMovements({ ...base, reversed, sign }) }))),
  );
  for (const { sign, reversed, rows } of parts) {
    // El importe lleva el signo del movimiento sumado: el del original o, en una reversión, el contrario.
    const negative = (sign === 'negative') !== reversed;
    for (const row of rows) {
      const sum = result.get(row.itemId) ?? { quantity: 0n, value: 0n, noCostLines: 0, lines: 0 };
      sum.quantity += row.quantity;
      sum.value += negative ? -row.total : row.total;
      sum.noCostLines += row.uncosted;
      sum.lines += row.lines;
      result.set(row.itemId, sum);
    }
  }
  return result;
}

/** Salida como pérdida o consumo: cantidad y valor positivos, valor redondeado una vez a 2 decimales. */
const asOutflow = (sum: { quantity: bigint; value: bigint; noCostLines: number; lines: number } | undefined): ReportAmount =>
  sum ? { quantity: -sum.quantity, value: divideRounded(-sum.value, 100n), noCostLines: sum.noCostLines, lines: sum.lines } : ZERO;
/** Neto con signo (diferencias), valor redondeado una vez. */
const asNet = (sum: { quantity: bigint; value: bigint; noCostLines: number; lines: number } | undefined): ReportAmount =>
  sum ? { quantity: sum.quantity, value: divideRounded(sum.value, 100n), noCostLines: sum.noCostLines, lines: sum.lines } : ZERO;

/** Campos del artículo que cambian su costo y se reconstruyen con el historial (DT-T5-10, PV-T5-5). */
const COST_FIELDS = ['referenceCost', 'inventoriable', 'type'] as const;

/** Valor del historial (`itemSnapshot`) de un campo de costo, o undefined si no es válido. */
function historicValue(field: (typeof COST_FIELDS)[number], value: unknown): Partial<InventoryItem> | undefined {
  if (field === 'inventoriable') return typeof value === 'boolean' ? { inventoriable: value } : undefined;
  if (field === 'type') return (ITEM_TYPES as readonly unknown[]).includes(value) ? { type: value as ItemType } : undefined;
  if (value === null) return { referenceCost: null };
  const parsed = parseDecimal(value, { scale: COST_SCALE, integerDigits: COST_INTEGER_DIGITS });
  return parsed.ok ? { referenceCost: parsed.value } : undefined;
}

/**
 * Catálogo de costeo al cierre de un día (DT-T5-10): versiones vigentes en ese instante, CPP del último movimiento
 * anterior y, por artículo, el costo de referencia, el inventariable y el tipo de esa fecha (el `before` del primer
 * cambio posterior; sin cambios, el actual). Un artículo creado después no existía. El nombre es el actual.
 */
async function costCatalogAt(reader: InventoryStoreReader, end: Date) {
  const [versions, changes] = await Promise.all([reader.recipeVersionsAt(end), reader.itemChangesSince(end)]);
  const ids = [...new Set(versions.flatMap((version) => [version.itemId, ...version.lines.map((line) => line.ingredientId)]))];
  const [found, last] = await Promise.all([reader.itemsByIds(ids), reader.lastMovementsBefore(end, ids)]);
  const restored = new Map<number, Partial<InventoryItem>>();
  for (const change of changes) {
    const fields = restored.get(change.entityId) ?? {};
    for (const entry of change.changes) {
      const field = COST_FIELDS.find((name) => name === entry.field);
      if (field === undefined || field in fields) continue;
      Object.assign(fields, historicValue(field, entry.before));
    }
    restored.set(change.entityId, fields);
  }
  const items = new Map<number, InventoryItem>();
  for (const item of found) {
    if (item.createdAt.getTime() >= end.getTime()) continue;
    items.set(item.id, { ...item, ...restored.get(item.id) });
  }
  const cpp = new Map<number, bigint>();
  for (const movement of last) if (movement.avgCostAfter !== null) cpp.set(movement.itemId, movement.avgCostAfter);
  return { current: versions, items, recipes: new Map(versions.map((version) => [version.itemId, version])), cpp };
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
      // R-3 (REQ-F-055): sin ids válidos que comprobar, los errores de formato se informan sin leer la base.
      if (itemId === null && categoryId === null && actorId === null && documentId === null) fail(errors);
      return store.read(async (reader) => {
        // CA-12: un id que no existe es un error en su campo, sin datos parciales; junto con los de formato (R-3).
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
      if (supplierId === null && itemId === null) fail(errors);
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
      return store.read(async (reader) => {
        const item = await reader.getItem(itemId);
        // R-3 (REQ-F-055): con errores de fecha, el artículo que falta va en su campo; solo, sigue siendo 404.
        if ((!item || !holdsStock(item)) && Object.keys(errors).length > 0) errors.itemId = 'El artículo no existe o no lleva existencias.';
        fail(errors);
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

    async waste(filter = {}) {
      const errors: FieldErrors = {};
      const range = readDateRange(filter, today(), errors);
      const itemId = readOptionalId(filter.itemId, 'itemId', 'Elige un artículo de la lista.', errors);
      const categoryId = readOptionalId(filter.categoryId, 'categoryId', 'Elige una categoría de la lista.', errors);
      const reason = isBlank(filter.reason) ? null : filter.reason;
      if (reason !== null && !(WASTE_REASONS as readonly unknown[]).includes(reason)) errors.reason = 'Elige un motivo de la lista.';
      const actorId = readOptionalId(filter.actorId, 'actorId', 'Elige un usuario de la lista.', errors);
      if (itemId === null && categoryId === null && actorId === null) fail(errors);
      return store.read(async (reader) => {
        const [item, category, authors] = await Promise.all([
          itemId === null ? null : reader.getItem(itemId),
          categoryId === null ? null : reader.getCategory(categoryId),
          actorId === null ? [] : reader.documentAuthors(),
        ]);
        if (itemId !== null && (!item || !holdsStock(item))) errors.itemId = 'El artículo no existe o no lleva existencias.';
        if (categoryId !== null && !category) errors.categoryId = 'La categoría no existe.';
        if (actorId !== null && !authors.some((author) => author.id === actorId)) errors.actorId = 'Ese usuario no registró documentos.';
        fail(errors);
        const reasons = reason === null ? WASTE_REASONS : [reason as string];
        const perReason = await Promise.all(
          reasons.map(async (current) => ({
            reason: current,
            sums: await signedSums(reader, { from: range.from, to: range.to, documentType: 'merma', reason: current, itemId, categoryId, actorId, keyInputOnly: false }, ['negative']),
          })),
        );
        const items = new Map((await reader.itemsByIds([...new Set(perReason.flatMap(({ sums }) => [...sums.keys()]))])).map((entry) => [entry.id, entry]));
        const rows: WasteRow[] = [];
        for (const { reason: current, sums } of perReason) {
          const group: WasteRow[] = [];
          for (const [id, sum] of sums) {
            const owner = items.get(id);
            if (owner) group.push({ reason: current, item: owner, ...asOutflow(sum) });
          }
          rows.push(...group.sort((a, b) => byName(a.item, b.item)));
        }
        const byReason = reasons.flatMap((current) => {
          const group = rows.filter((row) => row.reason === current);
          return group.length === 0 ? [] : [{ reason: current, count: group.length, value: group.reduce((sum, row) => sum + row.value, 0n), noCostLines: group.reduce((sum, row) => sum + row.noCostLines, 0), lines: group.reduce((sum, row) => sum + row.lines, 0) }];
        });
        const byItemMap = new Map<number, { item: InventoryItem; value: bigint; noCostLines: number; lines: number }>();
        for (const row of rows) {
          const entry = byItemMap.get(row.item.id) ?? { item: row.item, value: 0n, noCostLines: 0, lines: 0 };
          entry.value += row.value;
          entry.noCostLines += row.noCostLines;
          entry.lines += row.lines;
          byItemMap.set(row.item.id, entry);
        }
        return {
          range,
          rows,
          byReason,
          byItem: [...byItemMap.values()].sort((a, b) => byName(a.item, b.item)),
          total: { value: rows.reduce((sum, row) => sum + row.value, 0n), noCostLines: rows.reduce((sum, row) => sum + row.noCostLines, 0), lines: rows.reduce((sum, row) => sum + row.lines, 0) },
        };
      });
    },

    async consumption(filter = {}) {
      const errors: FieldErrors = {};
      const range = readDateRange(filter, today(), errors);
      const categoryId = readOptionalId(filter.categoryId, 'categoryId', 'Elige una categoría de la lista.', errors);
      if (categoryId === null) fail(errors);
      return store.read(async (reader) => {
        if (categoryId !== null && !(await reader.getCategory(categoryId))) errors.categoryId = 'La categoría no existe.';
        fail(errors);
        const base = { from: range.from, to: range.to, reason: null, itemId: null, categoryId, actorId: null, keyInputOnly: true };
        const [production, waste, internalUse, sales, adjustments, counts] = await Promise.all([
          signedSums(reader, { ...base, documentType: 'produccion' }, ['negative']),
          signedSums(reader, { ...base, documentType: 'merma' }, ['negative']),
          signedSums(reader, { ...base, documentType: 'consumo_interno' }, ['negative']),
          signedSums(reader, { ...base, documentType: 'venta' }, ['negative']),
          signedSums(reader, { ...base, documentType: 'ajuste' }, ['negative', 'positive']),
          signedSums(reader, { ...base, documentType: 'conteo' }, ['negative', 'positive']),
        ]);
        // Insumos clave vigentes de la categoría (también los no inventariables) y los que tuvieron movimientos.
        const marked: InventoryItem[] = [];
        for (let page = 1; ; page += 1) {
          const result = await reader.listItems({ status: 'all', type: null, categoryId, q: null, keyInput: true, page, pageSize: KARDEX_PAGE_SIZE });
          marked.push(...result.items);
          if (result.items.length === 0 || marked.length >= result.total) break;
        }
        const moved = [production, waste, internalUse, sales, adjustments, counts].flatMap((sums) => [...sums.keys()]);
        const known = new Set(marked.map((entry) => entry.id));
        const extra = await reader.itemsByIds([...new Set(moved)].filter((id) => !known.has(id)));
        const items = [...marked.filter((entry) => entry.kind !== 'parent' && (entry.active || moved.includes(entry.id))), ...extra].sort(byName);
        const rows = items.map((entry): ConsumptionRow => {
          const differences = addAmounts(asNet(adjustments.get(entry.id)), asNet(counts.get(entry.id)));
          const row = { production: asOutflow(production.get(entry.id)), waste: asOutflow(waste.get(entry.id)), internalUse: asOutflow(internalUse.get(entry.id)), sale: asOutflow(sales.get(entry.id)) };
          const total = addAmounts(addAmounts(addAmounts(row.production, row.waste), row.internalUse), row.sale);
          return { item: entry, ...row, differences, total, nonInventoriable: !entry.inventoriable };
        });
        const sum = (pick: (row: ConsumptionRow) => ReportAmount) => rows.reduce((total, row) => addAmounts(total, pick(row)), ZERO);
        return {
          range,
          rows,
          totals: { production: sum((row) => row.production), waste: sum((row) => row.waste), internalUse: sum((row) => row.internalUse), sale: sum((row) => row.sale), differences: sum((row) => row.differences), total: sum((row) => row.total) },
        };
      });
    },

    async costSheets(filter = {}) {
      const errors: FieldErrors = {};
      const date = readValuationDate(filter.date, today(), errors);
      const type = isBlank(filter.type) ? 'compuesto' : filter.type;
      if (!(COST_SHEET_TYPES as readonly unknown[]).includes(type)) errors.type = 'Elige un tipo de la lista.';
      const page = readPage(filter.page, errors);
      fail(errors);
      return store.read(async (reader) => {
        const catalog = date === null ? await loadCostCatalog(reader) : await costCatalogAt(reader, endOf(date));
        const calculator = createCostCalculator(catalog);
        const entries: CostSheetEntry[] = [];
        for (const version of catalog.current) {
          const item = catalog.items.get(version.itemId);
          if (item && item.type === type) entries.push({ item, version, cost: calculator.recipeCost(version) });
        }
        entries.sort((a, b) => byName(a.item, b.item));
        const start = (page - 1) * KARDEX_PAGE_SIZE;
        return { date, type: type as ItemType, entries: entries.slice(start, start + KARDEX_PAGE_SIZE), page: { number: page, size: KARDEX_PAGE_SIZE, total: entries.length } };
      });
    },

    async costSheet(itemId, filter = {}) {
      const errors: FieldErrors = {};
      const date = readValuationDate(filter.date, today(), errors);
      fail(errors);
      return store.read(async (reader) => {
        const item = await reader.getItem(itemId);
        if (!item || !(COST_SHEET_TYPES as readonly string[]).includes(item.type)) throw new ItemNotFoundError();
        const catalog = date === null ? await loadCostCatalog(reader) : await costCatalogAt(reader, endOf(date));
        const version = catalog.recipes.get(itemId);
        const shown = catalog.items.get(itemId);
        if (!version || !shown) return { date, item, current: null, ingredients: [] };
        const cost = createCostCalculator(catalog).recipeCost(version);
        const ingredients = await reader.itemsByIds(version.lines.map((line) => line.ingredientId));
        return { date, item: shown, current: { version, cost }, ingredients };
      });
    },
  });
}
