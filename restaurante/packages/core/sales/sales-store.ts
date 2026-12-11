import type { Product } from '../catalog/index.ts';
import type { InventoryStoreReader, InventoryStoreTx } from '../inventory/index.ts';
import type { BusinessId } from '../shared/index.ts';
import type { CutSaleRow } from './cash-math.ts';
import type {
  CashAdjustment,
  CashCut,
  CashMovement,
  CashSession,
  CashSessionStatus,
  CashSetting,
  CashSettingChange,
  NewCashAdjustment,
  NewCashMovement,
  NewCashSession,
  NewCashSettingChange,
  NewPaymentMethodChange,
  PaymentMethodChange,
  PaymentMethodRecord,
} from './cash-schema.ts';
import type { NewSale, NewSaleLinkChange, Sale, SaleCancellation, SaleLink, SaleLinkChange, SaleStatus } from './sale-schema.ts';
import type {
  DiningTable,
  DiningTableChange,
  NewDiningTable,
  NewDiningTableChange,
  NewTab,
  NewTabEvent,
  NewTabLine,
  Tab,
  TabDiner,
  TabEvent,
  TabLine,
  TabPatch,
  TabTable,
} from './tab-schema.ts';

/**
 * Store de ventas (REQ-F-056): contrato que implementan Prisma/MySQL (packages/db) y la memoria
 * (memory-sales-store.ts). Amplía el store del inventario porque la venta y su documento del Kardex se
 * escriben en la misma transacción (RF-4): `saleTransaction` tiene la semántica de `kardexTransaction`
 * (READ COMMITTED, bloqueo de filas en orden, reintento ante interbloqueo y espera agotada = InventoryBusyError).
 *
 * Orden de bloqueo (DT-2, ampliado por DT-T2-8 de REQ-F-057): sesión de caja (compartido en la venta, el
 * movimiento y la anulación; exclusivo en el Z) → venta (anulación) → documento → existencias por id ascendente →
 * folio (último). Nadie sube un candado compartido a exclusivo.
 *
 * Mesas y cuentas (REQ-F-058, DT-58-5): cuenta (`lockTab`) → mesas por id ascendente (`lockTables`) → sesión de
 * caja → existencias → folio. Una transacción bloquea como máximo una cuenta y nunca una cuenta después de una
 * mesa; el catálogo de mesas bloquea solo mesas y el Z, solo la sesión.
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

  // Caja (REQ-F-057).
  /** Catálogo por posición; el inicial si la tabla está vacía. */
  paymentMethods(): Promise<PaymentMethodRecord[]>;
  paymentMethodHistory(code: string): Promise<PaymentMethodChange[]>;
  /** Fondo sugerido; el inicial ($0) si no hay fila. */
  cashSetting(): Promise<CashSetting>;
  cashSettingHistory(): Promise<CashSettingChange[]>;
  /** Sesión abierta (lectura sin candado), o null. */
  openCashSession(): Promise<CashSession | null>;
  cashSessionById(id: number): Promise<CashSession | null>;
  cashSessionByIdempotencyKey(key: string): Promise<CashSession | null>;
  /** Sesión cerrada cuyo periodo `[opened_at, closed_at)` contiene el instante, o null (PC-8). */
  closedCashSessionAt(instant: Date): Promise<CashSession | null>;
  cashMovements(sessionId: number): Promise<CashMovement[]>;
  cashMovementByIdempotencyKey(key: string): Promise<CashMovement | null>;
  /** Ventas asignadas a la sesión (`sesion`), vigentes y anuladas. */
  cutSales(sessionId: number): Promise<CutSaleRow[]>;
  cashCut(sessionId: number): Promise<CashCut | null>;
  cashCutByIdempotencyKey(key: string): Promise<CashCut | null>;
  /** Z del más reciente al más antiguo, y el total. */
  listCashCuts(query: { page: number; pageSize: number }): Promise<{ cuts: { session: CashSession; cut: CashCut }[]; total: number }>;
  /** Anexo de la sesión con cada venta, por id. */
  cashAdjustments(sessionId: number): Promise<(CashAdjustment & { sale: CutSaleRow & { folio: number; soldAt: Date } })[]>;
  /** Ventas «Fuera de corte», de la más reciente a la más antigua, y el total. */
  outOfCutSales(query: { page: number; pageSize: number }): Promise<{ sales: Sale[]; total: number }>;

  // Mesas y cuentas (REQ-F-058).
  /** Todas las mesas, por posición y id. */
  diningTables(): Promise<DiningTable[]>;
  tableHistory(tableId: number): Promise<DiningTableChange[]>;
  /** La cuenta con sus mesas, comensales y líneas (lectura sin candado), o null. */
  tabById(id: number): Promise<Tab | null>;
  tabByIdempotencyKey(key: string): Promise<Tab | null>;
  /** Historial de la cuenta, del más antiguo al más reciente. */
  tabEvents(tabId: number): Promise<TabEvent[]>;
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

  // Caja (REQ-F-057).
  /** Catálogo (lo crea si falta); con `lock`, bloquea todas sus filas (escrituras del catálogo). */
  ensurePaymentMethods(options: { lock: boolean }): Promise<PaymentMethodRecord[]>;
  insertPaymentMethod(method: PaymentMethodRecord): Promise<void>;
  /** Guarda nombre, modo y estado si la versión sigue siendo `expectedVersion`; false si cambió. */
  updatePaymentMethod(method: PaymentMethodRecord, expectedVersion: number): Promise<boolean>;
  addPaymentMethodChange(change: NewPaymentMethodChange): Promise<void>;
  /** Guarda el fondo sugerido si la versión sigue siendo `expectedVersion`; false si cambió. */
  saveCashSetting(setting: CashSetting, expectedVersion: number): Promise<boolean>;
  addCashSettingChange(change: NewCashSettingChange): Promise<void>;
  /** Bloquea la sesión (compartido o exclusivo) hasta el fin de la transacción y devuelve su estado; null si no existe. */
  lockCashSession(id: number, mode: 'share' | 'update'): Promise<CashSessionStatus | null>;
  /** Abre la sesión. Otra abierta o una clave repetida lanza IdempotencyRaceError. */
  insertCashSession(session: NewCashSession): Promise<CashSession>;
  /** Una clave repetida lanza IdempotencyRaceError. */
  insertCashMovement(movement: NewCashMovement): Promise<CashMovement>;
  /** Cierra la sesión si sigue abierta; false si ya no lo estaba. */
  closeCashSession(id: number, close: { closedAt: Date; closedById: number; closedByName: string }): Promise<boolean>;
  /** Guarda el Z. Una clave repetida (o un Z ya guardado de la sesión) lanza IdempotencyRaceError. */
  insertCashCut(cut: CashCut): Promise<void>;
  insertCashAdjustment(adjustment: NewCashAdjustment): Promise<void>;

  // Mesas y cuentas (REQ-F-058, DT-58-3 a DT-58-5).
  /** Bloquea la cuenta hasta el fin de la transacción (primer candado). false si no existe. */
  lockTab(id: number): Promise<boolean>;
  /** Bloquea las mesas por id ascendente y las devuelve (las que no existen, no). */
  lockTables(ids: readonly number[]): Promise<DiningTable[]>;
  /** Bloquea todas las mesas por id ascendente (catálogo: nombres únicos y tope de activas). */
  lockAllTables(): Promise<DiningTable[]>;
  /** Un nombre repetido (carrera con la tabla vacía) lanza IdempotencyRaceError. */
  insertTable(table: NewDiningTable): Promise<DiningTable>;
  /** Guarda nombre, posición, estado y versión de una mesa ya bloqueada. */
  updateTable(table: DiningTable): Promise<void>;
  /** Ocupa (id de la cuenta) o libera (null) una mesa ya bloqueada. */
  setTableOccupant(tableId: number, tabId: number | null): Promise<void>;
  addTableChanges(changes: readonly NewDiningTableChange[]): Promise<void>;
  /** Una clave de envío repetida lanza IdempotencyRaceError. Devuelve el id. */
  insertTab(tab: NewTab): Promise<number>;
  updateTab(id: number, patch: TabPatch): Promise<void>;
  addTabTable(tabId: number, entry: Pick<TabTable, 'tableId' | 'addedAt' | 'addedById' | 'addedByName'>): Promise<void>;
  releaseTabTable(tabId: number, tableId: number, release: { releasedAt: Date; releasedById: number; releasedByName: string }): Promise<void>;
  /** Devuelve el id. */
  insertDiner(tabId: number, diner: Omit<TabDiner, 'id'>): Promise<number>;
  updateDiner(id: number, patch: Partial<Pick<TabDiner, 'name' | 'status' | 'version' | 'saleId'>>): Promise<void>;
  /** Devuelve los ids, en el mismo orden. */
  insertTabLines(lines: readonly NewTabLine[]): Promise<number[]>;
  updateTabLine(id: number, patch: Partial<Pick<TabLine, 'dinerId' | 'status' | 'removedAt' | 'removedById' | 'removedByName' | 'removeReason'>>): Promise<void>;
  addTabEvents(events: readonly NewTabEvent[]): Promise<void>;
}

export interface SalesStore {
  read<T>(task: (reader: SalesStoreReader) => Promise<T>): Promise<T>;
  /** Transacción de una venta, su anulación, un enlace, la caja o una cuenta (semántica de `kardexTransaction`). */
  saleTransaction<T>(task: (tx: SalesStoreTx) => Promise<T>): Promise<T>;
}
