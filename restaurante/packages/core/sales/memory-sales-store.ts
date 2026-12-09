import type { Product } from '../catalog/index.ts';
import { IdempotencyRaceError, type InventoryStore, type InventoryStoreReader } from '../inventory/index.ts';
import type { BusinessId } from '../shared/index.ts';
import type { Sale, SaleLink, SaleLinkChange } from './sale-schema.ts';
import type { PendingLineRow, SalesStore, SalesStoreReader, SalesStoreTx } from './sales-store.ts';

/**
 * Store de ventas en memoria (REQ-F-056): mismas operaciones que el de Prisma, sin base de datos. Para las
 * pruebas unitarias. Comparte la transacción del store del inventario en memoria (`kardexTransaction`): la
 * venta y su documento se publican juntos o no se publica nada.
 */

export interface MemorySalesState {
  sales: Sale[];
  links: Map<string, SaleLink>;
  linkChanges: SaleLinkChange[];
  nextSaleId: number;
  nextLinkChangeId: number;
  lastFolio: number;
}

export interface MemorySalesStore extends SalesStore {
  readonly state: MemorySalesState;
}

const copyState = (state: MemorySalesState): MemorySalesState => ({
  sales: structuredClone(state.sales),
  links: structuredClone(state.links),
  linkChanges: structuredClone(state.linkChanges),
  nextSaleId: state.nextSaleId,
  nextLinkChangeId: state.nextLinkChangeId,
  lastFolio: state.lastFolio,
});

export function createMemorySalesStore({ inventory, products }: { inventory: InventoryStore; products: { listBusiness(business: BusinessId): Promise<Product[]> } }): MemorySalesStore {
  const state: MemorySalesState = { sales: [], links: new Map(), linkChanges: [], nextSaleId: 1, nextLinkChangeId: 1, lastFolio: 0 };

  const salesReaderOn = (data: MemorySalesState): Omit<SalesStoreReader, keyof InventoryStoreReader> => ({
    productsOf: (business) => products.listBusiness(business),
    async saleById(id) {
      return structuredClone(data.sales.find((sale) => sale.id === id) ?? null);
    },
    async saleByIdempotencyKey(key) {
      return structuredClone(data.sales.find((sale) => sale.idempotencyKey === key) ?? null);
    },
    async listSales({ from, to, business, status, page, pageSize }) {
      const all = data.sales
        .filter((sale) => sale.businessDate >= from && sale.businessDate <= to && (business === null || sale.business === business) && (status === null || sale.status === status))
        .sort((a, b) => b.id - a.id);
      return { sales: structuredClone(all.slice((page - 1) * pageSize, page * pageSize)), total: all.length };
    },
    async pendingLines({ from, to, page, pageSize }) {
      const rows: PendingLineRow[] = data.sales
        .filter((sale) => sale.status === 'vigente' && sale.businessDate >= from && sale.businessDate <= to)
        .sort((a, b) => b.id - a.id)
        .flatMap((sale) =>
          sale.lines
            .filter((line) => line.noDiscountReason !== null || line.costIncomplete)
            .map((line) => ({ sale: { id: sale.id, folio: sale.folio, business: sale.business, businessDate: sale.businessDate, soldAt: sale.soldAt, actorName: sale.actorName }, line })),
        );
      return { rows: structuredClone(rows.slice((page - 1) * pageSize, page * pageSize)), total: rows.length };
    },
    async lastBusinessOf(actorId) {
      const last = [...data.sales].reverse().find((sale) => sale.actorId === actorId);
      return last?.business ?? null;
    },
    async linksOf(business) {
      return structuredClone([...data.links.values()].filter((link) => link.business === business));
    },
    async linksByKeys(keys) {
      return structuredClone(keys.flatMap((key) => (data.links.has(key) ? [data.links.get(key) as SaleLink] : [])));
    },
    async linkHistory(unitKey) {
      return structuredClone(data.linkChanges.filter((change) => change.unitKey === unitKey).sort((a, b) => b.id - a.id));
    },
  });

  const salesTxOn = (data: MemorySalesState) => ({
    ...salesReaderOn(data),
    async lockSale(id: number) {
      return data.sales.some((sale) => sale.id === id);
    },
    async nextFolio() {
      data.lastFolio += 1;
      return data.lastFolio;
    },
    async insertSale(sale: Parameters<SalesStoreTx['insertSale']>[0]) {
      if (data.sales.some((other) => other.idempotencyKey === sale.idempotencyKey)) throw new IdempotencyRaceError();
      const saved: Sale = { ...structuredClone(sale), id: data.nextSaleId };
      data.nextSaleId += 1;
      data.sales.push(saved);
      return structuredClone(saved);
    },
    async cancelSale(id: number, cancellation: Parameters<SalesStoreTx['cancelSale']>[1]) {
      const sale = data.sales.find((other) => other.id === id);
      if (!sale || sale.status !== 'vigente') return false;
      Object.assign(sale, { status: 'anulada', ...structuredClone(cancellation) });
      return true;
    },
    async lockLink(unitKey: string) {
      return structuredClone(data.links.get(unitKey) ?? null);
    },
    async saveLink(link: SaleLink) {
      data.links.set(link.unitKey, structuredClone(link));
    },
    async removeLink(unitKey: string) {
      data.links.delete(unitKey);
    },
    async addLinkChange(change: Parameters<SalesStoreTx['addLinkChange']>[0]) {
      data.linkChanges.push({ ...structuredClone(change), id: data.nextLinkChangeId });
      data.nextLinkChangeId += 1;
    },
  });

  return {
    state,
    read: (task) => inventory.read((reader) => task({ ...reader, ...salesReaderOn(state) })),
    saleTransaction: (task) =>
      inventory.kardexTransaction(async (tx) => {
        const draft = copyState(state);
        const result = await task({ ...tx, ...salesTxOn(draft) });
        // La transacción del inventario publica su copia justo después, sin esperas intermedias.
        Object.assign(state, draft);
        return result;
      }),
  };
}
