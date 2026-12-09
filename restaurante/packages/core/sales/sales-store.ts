import type { Product } from '../catalog/index.ts';
import type { InventoryStoreReader, InventoryStoreTx } from '../inventory/index.ts';
import type { BusinessId } from '../shared/index.ts';
import type { NewSale, NewSaleLinkChange, Sale, SaleCancellation, SaleLink, SaleLinkChange, SaleStatus } from './sale-schema.ts';

/**
 * Store de ventas (REQ-F-056): contrato que implementan Prisma/MySQL (packages/db) y la memoria
 * (memory-sales-store.ts). Amplía el store del inventario porque la venta y su documento del Kardex se
 * escriben en la misma transacción (RF-4): `saleTransaction` tiene la semántica de `kardexTransaction`
 * (READ COMMITTED, bloqueo de filas en orden, reintento ante interbloqueo y espera agotada = InventoryBusyError).
 *
 * Orden de bloqueo (DT-2): venta (anulación) → documento → existencias por id ascendente → folio (último).
 */

export interface SaleQuery {
  from: string;
  to: string;
  business: BusinessId | null;
  status: SaleStatus | null;
  page: number;
  pageSize: number;
}

export interface PendingLineQuery {
  from: string;
  to: string;
  page: number;
  pageSize: number;
}

export interface PendingLineRow {
  sale: Pick<Sale, 'id' | 'folio' | 'business' | 'businessDate' | 'soldAt' | 'actorName'>;
  line: Sale['lines'][number];
}

export interface SalesStoreReader extends InventoryStoreReader {
  /** Productos del negocio, eliminados incluidos (con sus variantes). */
  productsOf(business: BusinessId): Promise<Product[]>;
  saleById(id: number): Promise<Sale | null>;
  saleByIdempotencyKey(key: string): Promise<Sale | null>;
  /** Ventas por fecha del negocio, de la más reciente a la más antigua, y el total. */
  listSales(query: SaleQuery): Promise<{ sales: Sale[]; total: number }>;
  /** Líneas de ventas vigentes con «Sin descuento» o «Costo incompleto», de la más reciente a la más antigua. */
  pendingLines(query: PendingLineQuery): Promise<{ rows: PendingLineRow[]; total: number }>;
  /** Negocio de la última venta del usuario, o null. */
  lastBusinessOf(actorId: number): Promise<BusinessId | null>;
  linksOf(business: BusinessId): Promise<SaleLink[]>;
  linksByKeys(keys: readonly string[]): Promise<SaleLink[]>;
  linkHistory(unitKey: string): Promise<SaleLinkChange[]>;
}

export interface SalesStoreTx extends SalesStoreReader, InventoryStoreTx {
  /** Bloquea la venta hasta el fin de la transacción (anulación). false si no existe. */
  lockSale(id: number): Promise<boolean>;
  /** Siguiente folio (DT-1): incrementa y bloquea el contador; se pide al final de la transacción. */
  nextFolio(): Promise<number>;
  /** Inserta la venta con sus líneas y pagos. Una clave de idempotencia repetida lanza IdempotencyRaceError. */
  insertSale(sale: NewSale & { folio: number }): Promise<Sale>;
  /** Marca la venta como anulada (solo si sigue vigente); false si ya no lo estaba. */
  cancelSale(id: number, cancellation: SaleCancellation): Promise<boolean>;
  /** Bloquea el enlace de la unidad (exista o no) hasta el fin de la transacción. */
  lockLink(unitKey: string): Promise<SaleLink | null>;
  /** Crea o reemplaza el enlace. */
  saveLink(link: SaleLink): Promise<void>;
  removeLink(unitKey: string): Promise<void>;
  addLinkChange(change: NewSaleLinkChange): Promise<void>;
}

export interface SalesStore {
  read<T>(task: (reader: SalesStoreReader) => Promise<T>): Promise<T>;
  /** Transacción de una venta, su anulación o un enlace (semántica de `kardexTransaction`). */
  saleTransaction<T>(task: (tx: SalesStoreTx) => Promise<T>): Promise<T>;
}
