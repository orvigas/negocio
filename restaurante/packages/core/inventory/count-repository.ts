import { parseDecimal } from './decimal.ts';
import {
  COUNT_PAGE_SIZE,
  compareCountLines,
  countDifference,
  countableItem,
  type CountLine,
  type InventoryCount,
} from './count-schema.ts';
import { CountAlreadyOpenError, CountClosedError, CountNotFoundError, InventoryValidationError, type FieldErrors } from './errors.ts';
import { normalizeAuthor, type InventoryAuthor } from './inventory-repository.ts';
import type { InventoryStore, InventoryStoreReader, InventoryStoreTx } from './inventory-store.ts';
import type { InventoryItem } from './item-schema.ts';
import { COUNT_MAX_LINES } from './kardex-schema.ts';
import type { CountApplyInput, CountApplyResult, KardexRepository } from './kardex-repository.ts';
import { readId } from './text.ts';
import { UNIT_CONVERSION_CODES, UnitConversionError, convertToBase } from './units.ts';

/**
 * Conteos físicos (REQ-F-052, T4, RF-T4-4 y RN-T4-4): abrir, capturar por páginas, revisar, aplicar y cancelar.
 * Solo administradores y gerentes (la `api` lo impone; Cocina no captura conteos, P-8).
 *
 * - Abrir: por categoría o de todo el inventario. Un solo conteo abierto (la clave única del store lo garantiza
 *   también ante dos peticiones a la vez); un segundo es CountAlreadyOpenError con el id del abierto.
 * - Capturar: de 50 en 50 artículos del alcance actual (activos, con existencias y de la categoría: incluye los
 *   que entraron a ella después de abrir). Cada línea guarda la existencia teórica del momento de la captura;
 *   una línea que se vuelve a guardar sin cambios conserva la suya. Dejar la cantidad vacía quita la captura.
 *   Hasta 500 artículos capturados (DT-T4-1).
 * - Aplicar: el documento Conteo del Kardex (`kardex.applyCount`), con un motivo por diferencia.
 * - Cancelar: cierra el conteo sin movimientos. Un conteo aplicado o cancelado ya no se modifica.
 * Un conteo abierto no bloquea ninguna otra operación del inventario.
 */

export interface CountEntry {
  item: InventoryItem;
  line: CountLine;
  /** Contado − existencia teórica al capturar (escala 3). */
  difference: bigint;
}

export interface CountDetail {
  count: InventoryCount;
  categoryName: string | null;
  /** Líneas capturadas, por nombre del artículo. */
  entries: CountEntry[];
}

export interface CountSheetEntry {
  item: InventoryItem;
  /** Existencia de ahora (la que se guardará como teórica si se captura). */
  quantity: bigint;
  line: CountLine | null;
}

export interface CountSheet {
  count: InventoryCount;
  categoryName: string | null;
  entries: CountSheetEntry[];
  page: { number: number; size: number; total: number };
  /** Artículos capturados en todo el conteo. */
  captured: number;
}

export interface CountPage {
  counts: (InventoryCount & { categoryName: string | null })[];
  page: { number: number; size: number; total: number };
}

export interface CountOpenInput {
  categoryId?: unknown;
}

export interface CountCaptureInput {
  lines?: unknown;
}

export interface CountRepository {
  open(input: CountOpenInput, author: InventoryAuthor): Promise<InventoryCount>;
  list(page?: unknown): Promise<CountPage>;
  get(id: number): Promise<CountDetail>;
  /** Página de la captura (50 artículos del alcance actual) con la existencia de ahora y lo ya capturado. */
  sheet(id: number, page?: unknown): Promise<CountSheet>;
  /** Guarda las cantidades contadas de una página; vacía: quita la captura del artículo. */
  capture(id: number, input: CountCaptureInput, author: InventoryAuthor): Promise<{ count: InventoryCount; captured: number }>;
  apply(id: number, input: CountApplyInput, author: InventoryAuthor): Promise<CountApplyResult>;
  cancel(id: number, author: InventoryAuthor): Promise<InventoryCount>;
}

const UNIT_MAX = 30;
const isBlank = (raw: unknown): boolean => raw === undefined || raw === null || (typeof raw === 'string' && raw.trim() === '');

function fail(errors: FieldErrors): void {
  if (Object.keys(errors).length > 0) throw new InventoryValidationError(errors);
}

function readPage(raw: unknown): number {
  if (raw === undefined || raw === null) return 1;
  const page = readId(raw);
  if (page === null) throw new InventoryValidationError({ page: 'La página debe ser un entero positivo.' });
  return page;
}

interface CaptureLine {
  index: number;
  itemId: number;
  /** null: cantidad vacía (quita la captura). */
  quantity: bigint | null;
  unit: string;
}

export function createCountRepository({ store, kardex, now = () => new Date() }: { store: InventoryStore; kardex: Pick<KardexRepository, 'applyCount'>; now?: () => Date }): CountRepository {
  if (!store) throw new TypeError('createCountRepository requiere un store');
  if (!kardex) throw new TypeError('createCountRepository requiere el repositorio del Kardex');

  async function categoryName(reader: InventoryStoreReader, count: InventoryCount): Promise<string | null> {
    return count.categoryId === null ? null : ((await reader.getCategory(count.categoryId))?.name ?? '');
  }

  /** Artículos del alcance actual del conteo, por nombre. */
  async function scopeItems(reader: InventoryStoreReader, count: InventoryCount): Promise<{ items: InventoryItem[]; quantities: Map<number, bigint> }> {
    const stock = await reader.allStock();
    const quantities = new Map(stock.map((row) => [row.itemId, row.quantity]));
    const items = (await reader.itemsByIds(stock.map((row) => row.itemId)))
      .filter((item) => countableItem(item, count.categoryId))
      .sort((a, b) => a.name.localeCompare(b.name, 'es') || a.id - b.id);
    return { items, quantities };
  }

  async function lockOpen(tx: InventoryStoreTx, id: number): Promise<InventoryCount> {
    if (!(await tx.lockCount(id))) throw new CountNotFoundError();
    const count = await tx.getCount(id);
    if (!count) throw new CountNotFoundError();
    if (count.status !== 'abierto') throw new CountClosedError();
    return count;
  }

  function readCaptureLines(raw: unknown): CaptureLine[] {
    const errors: FieldErrors = {};
    if (!Array.isArray(raw) || raw.length === 0) throw new InventoryValidationError({ lines: 'No hay ninguna cantidad que guardar.' });
    if (raw.length > COUNT_PAGE_SIZE) throw new InventoryValidationError({ lines: `Máximo ${COUNT_PAGE_SIZE} artículos por envío.` });
    const seen = new Set<number>();
    const lines = (raw as unknown[]).map((entry, index): CaptureLine => {
      const line = typeof entry === 'object' && entry !== null && !Array.isArray(entry) ? (entry as Record<string, unknown>) : null;
      const itemId = line ? readId(line.itemId) : null;
      if (!line || itemId === null) {
        errors[`lines.${index}.item`] = 'Elige un artículo.';
        return { index, itemId: 0, quantity: null, unit: '' };
      }
      if (seen.has(itemId)) errors[`lines.${index}.item`] = 'El artículo está repetido en el envío.';
      seen.add(itemId);
      if (isBlank(line.quantity)) return { index, itemId, quantity: null, unit: '' };
      // Lo contado puede ser 0 (no queda nada); no admite signo.
      const parsed = parseDecimal(line.quantity);
      if (!parsed.ok) errors[`lines.${index}.quantity`] = parsed.error;
      let unit = '';
      if (typeof line.unit !== 'string' || line.unit.trim() === '') errors[`lines.${index}.unit`] = 'Elige la unidad.';
      else if ([...line.unit.trim()].length > UNIT_MAX) errors[`lines.${index}.unit`] = `Máximo ${UNIT_MAX} caracteres.`;
      else unit = line.unit.trim().normalize('NFC');
      return { index, itemId, quantity: parsed.ok ? parsed.value : 0n, unit };
    });
    fail(errors);
    return lines;
  }

  return Object.freeze<CountRepository>({
    async open(input, rawAuthor) {
      const author = normalizeAuthor(rawAuthor);
      const categoryId = isBlank(input.categoryId) ? null : readId(input.categoryId);
      if (!isBlank(input.categoryId) && categoryId === null) throw new InventoryValidationError({ categoryId: 'Elige una categoría de la lista.' });
      try {
        return await store.kardexTransaction(async (tx) => {
          if (categoryId !== null) {
            const category = await tx.getCategory(categoryId);
            if (!category) throw new InventoryValidationError({ categoryId: 'La categoría no existe.' });
            if (!category.active) throw new InventoryValidationError({ categoryId: 'La categoría está inactiva: elige otra.' });
          }
          const open = await tx.openCount();
          if (open) throw new CountAlreadyOpenError(open.id);
          return tx.insertCount({ status: 'abierto', categoryId, openedAt: now(), openedById: author.id, openedByName: author.name, closedAt: null, closedById: null, closedByName: null, documentId: null });
        });
      } catch (err) {
        // Dos aperturas a la vez: la clave única rechaza la segunda; se informa el abierto.
        if (err instanceof CountAlreadyOpenError && err.countId === null) {
          const open = await store.read((reader) => reader.openCount());
          throw new CountAlreadyOpenError(open?.id ?? null);
        }
        throw err;
      }
    },

    async list(rawPage) {
      const page = readPage(rawPage);
      return store.read(async (reader) => {
        const [result, categories] = await Promise.all([reader.listCounts(page, COUNT_PAGE_SIZE), reader.listCategories()]);
        const names = new Map(categories.map((category) => [category.id, category.name]));
        return {
          counts: result.counts.map((count) => ({ ...count, categoryName: count.categoryId === null ? null : (names.get(count.categoryId) ?? '') })),
          page: { number: page, size: COUNT_PAGE_SIZE, total: result.total },
        };
      });
    },

    get(id) {
      return store.read(async (reader) => {
        const count = await reader.getCount(id);
        if (!count) throw new CountNotFoundError();
        const lines = await reader.countLines(id);
        const items = new Map((await reader.itemsByIds(lines.map((line) => line.itemId))).map((item) => [item.id, item]));
        const names = new Map([...items.values()].map((item) => [item.id, item.name]));
        const entries = lines
          .sort((a, b) => compareCountLines(a, b, names))
          .flatMap((line) => {
            const item = items.get(line.itemId);
            return item ? [{ item, line, difference: countDifference(line) }] : [];
          });
        return { count, categoryName: await categoryName(reader, count), entries };
      });
    },

    async sheet(id, rawPage) {
      const page = readPage(rawPage);
      return store.read(async (reader) => {
        const count = await reader.getCount(id);
        if (!count) throw new CountNotFoundError();
        const [{ items, quantities }, lines] = await Promise.all([scopeItems(reader, count), reader.countLines(id)]);
        const byItem = new Map(lines.map((line) => [line.itemId, line]));
        const start = (page - 1) * COUNT_PAGE_SIZE;
        return {
          count,
          categoryName: await categoryName(reader, count),
          entries: items.slice(start, start + COUNT_PAGE_SIZE).map((item) => ({ item, quantity: quantities.get(item.id) ?? 0n, line: byItem.get(item.id) ?? null })),
          page: { number: page, size: COUNT_PAGE_SIZE, total: items.length },
          captured: lines.length,
        };
      });
    },

    async capture(id, input, rawAuthor) {
      const author = normalizeAuthor(rawAuthor);
      const lines = readCaptureLines(input.lines);
      return store.kardexTransaction(async (tx) => {
        const count = await lockOpen(tx, id);
        const at = now();
        const errors: FieldErrors = {};
        const ids = lines.map((line) => line.itemId);
        const [items, stocks, existing] = await Promise.all([tx.itemsByIds(ids), tx.stockRows(ids), tx.countLines(id)]);
        const byId = new Map(items.map((item) => [item.id, item]));
        const previous = new Map(existing.map((line) => [line.itemId, line]));
        const saved: CountLine[] = [];
        const removed: number[] = [];
        for (const line of lines) {
          if (line.quantity === null) {
            if (previous.has(line.itemId)) removed.push(line.itemId);
            continue;
          }
          const item = byId.get(line.itemId);
          // DT-T4-3: solo artículos activos con existencias del alcance del conteo.
          if (!item || !countableItem(item, count.categoryId)) {
            errors[`lines.${line.index}.item`] = item && !item.active ? 'El artículo está inactivo: no se cuenta.' : 'El artículo no entra en este conteo.';
            continue;
          }
          let base: bigint;
          try {
            base = convertToBase(line.quantity, line.unit, item);
          } catch (err) {
            if (!(err instanceof UnitConversionError)) throw err;
            errors[`lines.${line.index}.${err.code === UNIT_CONVERSION_CODES.TOO_SMALL || err.code === UNIT_CONVERSION_CODES.TOO_LARGE ? 'quantity' : 'unit'}`] = err.message;
            continue;
          }
          const before = previous.get(line.itemId);
          // Sin cambios: conserva la existencia teórica de su captura (RN-T4-4).
          if (before && before.countedQuantity === base && before.enteredQuantity === line.quantity && before.enteredUnit === line.unit) continue;
          saved.push({
            countId: id,
            itemId: line.itemId,
            countedQuantity: base,
            enteredQuantity: line.quantity,
            enteredUnit: line.unit,
            theoreticalQuantity: stocks.get(line.itemId)?.quantity ?? 0n,
            reason: null,
            note: null,
            capturedAt: at,
            capturedById: author.id,
            capturedByName: author.name,
          });
        }
        fail(errors);
        const after = new Set(existing.map((line) => line.itemId));
        for (const itemId of removed) after.delete(itemId);
        for (const line of saved) after.add(line.itemId);
        if (after.size > COUNT_MAX_LINES) throw new InventoryValidationError({ lines: `Un conteo admite hasta ${COUNT_MAX_LINES} artículos capturados: aplica este conteo y abre otro para el resto.` });
        if (saved.length > 0 || removed.length > 0) {
          await tx.saveCountLines(id, saved, removed);
          const updated = { ...count, version: count.version + 1 };
          await tx.updateCount(updated);
          return { count: updated, captured: after.size };
        }
        return { count, captured: after.size };
      });
    },

    apply: (id, input, author) => kardex.applyCount(id, input, author),

    async cancel(id, rawAuthor) {
      const author = normalizeAuthor(rawAuthor);
      return store.kardexTransaction(async (tx) => {
        const count = await lockOpen(tx, id);
        const closed: InventoryCount = { ...count, status: 'cancelado', closedAt: now(), closedById: author.id, closedByName: author.name, version: count.version + 1 };
        await tx.updateCount(closed);
        return closed;
      });
    },
  });
}
