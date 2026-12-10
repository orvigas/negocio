import { MAX_QUANTITY, normalizeAuthor, parseDecimal, type InventoryAuthor, type InventoryItem } from '../inventory/index.ts';
import { BUSINESS_IDS, isBusinessId, type BusinessId } from '../shared/index.ts';
import { SaleLinkConflictError, SaleNotFoundError, SaleValidationError, type SaleFieldErrors } from './errors.ts';
import type { SaleLink, SaleLinkAction, SaleLinkChange, SaleUnit } from './sale-schema.ts';
import { productIdOfKey, saleUnitsOf, unitDisplayName } from './sale-units.ts';
import type { SalesStore, SalesStoreTx } from './sales-store.ts';

/**
 * Enlaces de las unidades de venta con su artículo (REQ-F-056, RF-1, DA-3, DA-4 y CA-5). Los gestionan el
 * Administrador y el Gerente (la API lo decide). Una unidad tiene como máximo un enlace; cada alta, cambio o
 * baja queda en el historial con quién, cuándo, el valor anterior y el nuevo. Un cambio solo afecta a las
 * ventas posteriores (RN-6): cada línea guarda el enlace que aplicó.
 */

/** Tipos que se pueden enlazar (RF-1): Compuesto, Intermedio o Reventa, o un padre (de Reventa o Compuesto). */
export const LINKABLE_TYPES = Object.freeze(['compuesto', 'intermedio', 'reventa'] as const);

export interface SaleLinkUnitEntry {
  unit: SaleUnit;
  link: SaleLink | null;
  item: InventoryItem | null;
  /** Aviso para quien enlaza (p. ej. un padre con variantes de unidades base distintas, DT-9). */
  warning: string | null;
}

export interface SaleLinkInput {
  itemId?: unknown;
  /** Texto decimal (> 0, 3 decimales) en la unidad base del artículo. */
  quantity?: unknown;
  /** Versión vigente del enlace (ausente o vacía si la unidad no tiene enlace). */
  version?: unknown;
}

export interface SaleLinkRepository {
  listUnits(filter?: { business?: unknown }): Promise<{ business: BusinessId; units: SaleLinkUnitEntry[]; unlinked: number }>;
  /** Unidades sin enlace de los dos negocios (pendientes, RF-5). */
  unlinkedUnits(): Promise<SaleUnit[]>;
  /** Autor verificado; sin id solo la semilla de desarrollo (como en el inventario). */
  setLink(unitKey: string, input: SaleLinkInput, actor: InventoryAuthor): Promise<SaleLink>;
  removeLink(unitKey: string, input: { version?: unknown }, actor: InventoryAuthor): Promise<void>;
  history(unitKey: string): Promise<{ unit: SaleUnit | null; changes: SaleLinkChange[] }>;
  /** Artículos activos que se pueden enlazar (padres y variantes incluidos), por nombre. */
  linkableItems(): Promise<InventoryItem[]>;
}

/** Tope de artículos por tipo en la lista de enlazables (un restaurante tiene unos cientos). */
const LINKABLE_PAGE = 1000;

const isBlank = (raw: unknown): boolean => raw === undefined || raw === null || (typeof raw === 'string' && raw.trim() === '');

function readVersion(raw: unknown): number | null {
  if (isBlank(raw)) return null;
  const value = typeof raw === 'number' ? raw : typeof raw === 'string' && /^\d{1,9}$/.test(raw.trim()) ? Number(raw.trim()) : Number.NaN;
  return Number.isSafeInteger(value) && value >= 1 ? value : -1;
}

/** Motivo por el que el artículo no se puede enlazar, o null. */
export function linkItemProblem(item: InventoryItem | undefined): string | null {
  if (!item) return 'El artículo no existe.';
  if (!item.active) return 'El artículo está inactivo.';
  if (!(LINKABLE_TYPES as readonly string[]).includes(item.type)) return 'Solo se enlaza un Compuesto, un Intermedio, una Reventa o un artículo padre.';
  return null;
}

export function createSaleLinkRepository({ store, now = () => new Date() }: { store: SalesStore; now?: () => Date }): SaleLinkRepository {
  if (!store) throw new TypeError('createSaleLinkRepository requiere un store');

  /** Unidad vigente de la clave (en cualquiera de los dos negocios), o null. */
  async function unitOf(reader: Pick<SalesStoreTx, 'productsOf'>, unitKey: string): Promise<SaleUnit | null> {
    const productId = productIdOfKey(unitKey);
    if (productId === null) return null;
    for (const business of BUSINESS_IDS) {
      const products = await reader.productsOf(business);
      if (!products.some((product) => product.id === productId)) continue;
      return saleUnitsOf(products, business).find((unit) => unit.key === unitKey) ?? null;
    }
    return null;
  }

  async function record(tx: SalesStoreTx, unit: SaleUnit, action: SaleLinkAction, before: SaleLink | null, after: SaleLink | null, author: { id: number | null; name: string }, at: Date): Promise<void> {
    const names = new Map((await tx.itemsByIds([before?.itemId, after?.itemId].filter((id): id is number => id !== undefined))).map((item) => [item.id, item.name]));
    await tx.addLinkChange({
      unitKey: unit.key,
      business: unit.business,
      productId: unit.productId,
      unitLabel: unitDisplayName(unit),
      action,
      itemIdBefore: before?.itemId ?? null,
      itemNameBefore: before ? (names.get(before.itemId) ?? null) : null,
      quantityBefore: before?.quantity ?? null,
      itemIdAfter: after?.itemId ?? null,
      itemNameAfter: after ? (names.get(after.itemId) ?? null) : null,
      quantityAfter: after?.quantity ?? null,
      at,
      actorId: author.id,
      actorName: author.name,
    });
  }

  return Object.freeze<SaleLinkRepository>({
    async listUnits(filter = {}) {
      if (!isBlank(filter.business) && !isBusinessId(filter.business)) throw new SaleValidationError({ business: 'Elige un negocio de la lista.' });
      const business: BusinessId = isBusinessId(filter.business) ? filter.business : 'birria';
      return store.read(async (reader) => {
        const units = saleUnitsOf(await reader.productsOf(business), business);
        const links = new Map((await reader.linksOf(business)).map((link) => [link.unitKey, link]));
        const items = new Map((await reader.itemsByIds([...new Set([...links.values()].map((link) => link.itemId))])).map((item) => [item.id, item]));
        const warnings = new Map<number, string | null>();
        for (const item of items.values()) {
          if (item.kind !== 'parent') continue;
          const bases = new Set((await reader.listVariants(item.id)).filter((variant) => variant.active).map((variant) => variant.baseUnit));
          warnings.set(item.id, bases.size > 1 ? 'Sus variantes tienen unidades base distintas: la cantidad se aplica en la unidad de la variante que se elija.' : null);
        }
        const entries = units.map((unit): SaleLinkUnitEntry => {
          const link = links.get(unit.key) ?? null;
          const item = link ? (items.get(link.itemId) ?? null) : null;
          return { unit, link, item, warning: item ? (warnings.get(item.id) ?? (item.active ? null : 'El artículo enlazado está inactivo: sus ventas quedan «Sin descuento».')) : null };
        });
        // Sin enlace primero (RF-1: la pantalla lista las unidades sin enlace).
        entries.sort((a, b) => Number(a.link !== null) - Number(b.link !== null));
        return { business, units: entries, unlinked: entries.filter((entry) => entry.link === null).length };
      });
    },

    async unlinkedUnits() {
      return store.read(async (reader) => {
        const result: SaleUnit[] = [];
        for (const business of BUSINESS_IDS) {
          const units = saleUnitsOf(await reader.productsOf(business), business);
          const linked = new Set((await reader.linksOf(business)).map((link) => link.unitKey));
          result.push(...units.filter((unit) => !linked.has(unit.key)));
        }
        return result;
      });
    },

    async setLink(unitKey, input, actor) {
      const author = normalizeAuthor(actor);
      const errors: SaleFieldErrors = {};
      const itemId = typeof input.itemId === 'number' ? input.itemId : typeof input.itemId === 'string' && /^\d{1,10}$/.test(input.itemId.trim()) ? Number(input.itemId.trim()) : Number.NaN;
      if (!(Number.isSafeInteger(itemId) && itemId >= 1)) errors.itemId = 'Elige el artículo.';
      const parsed = parseDecimal(input.quantity);
      let quantity = 0n;
      if (!parsed.ok) errors.quantity = parsed.error;
      else if (parsed.value <= 0n) errors.quantity = 'Escribe una cantidad mayor que 0.';
      else if (parsed.value > MAX_QUANTITY) errors.quantity = 'La cantidad supera el máximo que se puede guardar.';
      else quantity = parsed.value;
      const version = readVersion(input.version);
      if (version === -1) errors.version = 'Versión no válida.';
      if (Object.keys(errors).length > 0) throw new SaleValidationError(errors);
      return store.saleTransaction(async (tx) => {
        const unit = await unitOf(tx, unitKey);
        if (!unit) throw new SaleNotFoundError();
        const current = await tx.lockLink(unitKey);
        if ((current?.version ?? null) !== version) throw new SaleLinkConflictError(current ? { version: current.version } : null);
        const [item] = await tx.itemsByIds([itemId]);
        const problem = linkItemProblem(item);
        if (problem) throw new SaleValidationError({ itemId: problem });
        if (current && current.itemId === itemId && current.quantity === quantity) return current;
        const at = now();
        const link: SaleLink = { unitKey, business: unit.business, productId: unit.productId, itemId, quantity, version: (current?.version ?? 0) + 1, updatedAt: at, updatedById: author.id, updatedByName: author.name };
        await tx.saveLink(link);
        await record(tx, unit, current ? 'cambiar' : 'crear', current, link, author, at);
        return link;
      });
    },

    async removeLink(unitKey, input, actor) {
      const author = normalizeAuthor(actor);
      const version = readVersion(input.version);
      if (version === null || version === -1) throw new SaleValidationError({ version: 'Versión no válida.' });
      await store.saleTransaction(async (tx) => {
        const current = await tx.lockLink(unitKey);
        if (!current) throw new SaleNotFoundError();
        if (current.version !== version) throw new SaleLinkConflictError({ version: current.version });
        // Un enlace de una unidad que ya no existe (p. ej. variante renombrada, PT-1 A) también se puede quitar.
        const unit = (await unitOf(tx, unitKey)) ?? { key: unitKey, business: current.business, productId: current.productId, kind: 'unidad', productName: `Producto #${current.productId}`, label: null, priceCents: 0, available: false };
        await tx.removeLink(unitKey);
        await record(tx, unit, 'quitar', current, null, author, now());
      });
    },

    async linkableItems() {
      return store.read(async (reader) => {
        const found = new Map<number, InventoryItem>();
        for (const type of LINKABLE_TYPES) {
          const { items } = await reader.listItems({ status: 'active', type, categoryId: null, q: null, keyInput: null, page: 1, pageSize: LINKABLE_PAGE });
          for (const item of items) found.set(item.id, item);
        }
        for (const item of await reader.ingredientCandidates(LINKABLE_TYPES)) found.set(item.id, item);
        return [...found.values()].filter((item) => linkItemProblem(item) === null).sort((a, b) => a.name.localeCompare(b.name, 'es'));
      });
    },

    async history(unitKey) {
      if (productIdOfKey(unitKey) === null) throw new SaleNotFoundError();
      return store.read(async (reader) => ({ unit: await unitOf(reader, unitKey), changes: await reader.linkHistory(unitKey) }));
    },
  });
}
