import type { Product } from '../catalog/index.ts';
import { IdempotencyRaceError, type InventoryStore, type InventoryStoreReader } from '../inventory/index.ts';
import type { BusinessId } from '../shared/index.ts';
import type { CutSaleRow } from './cash-math.ts';
import {
  DEFAULT_CASH_SETTING,
  defaultPaymentMethods,
  type CashAdjustment,
  type CashCut,
  type CashMovement,
  type CashSession,
  type CashSetting,
  type CashSettingChange,
  type PaymentMethodChange,
  type PaymentMethodRecord,
} from './cash-schema.ts';
import type { Sale, SaleLink, SaleLinkChange } from './sale-schema.ts';
import type { PendingLineRow, SalesStore, SalesStoreReader, SalesStoreTx } from './sales-store.ts';
import { tableNameKey, type DiningTable, type DiningTableChange, type NewTab, type Tab, type TabDiner, type TabEvent, type TabLine, type TabTable } from './tab-schema.ts';

type StoredTab = NewTab & { id: number };
type StoredTabTable = Omit<TabTable, 'name'> & { tabId: number };
type StoredDiner = TabDiner & { tabId: number };
type StoredLine = TabLine & { tabId: number };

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
  // Caja (REQ-F-057).
  paymentMethods: PaymentMethodRecord[];
  paymentMethodChanges: PaymentMethodChange[];
  cashSetting: CashSetting | null;
  cashSettingChanges: CashSettingChange[];
  cashSessions: CashSession[];
  cashMovements: CashMovement[];
  cashCuts: CashCut[];
  cashAdjustments: CashAdjustment[];
  nextIds: { paymentMethodChange: number; cashSettingChange: number; cashSession: number; cashMovement: number; cashAdjustment: number };
  // Mesas y cuentas (REQ-F-058).
  tables: DiningTable[];
  tableChanges: DiningTableChange[];
  tabs: StoredTab[];
  tabTables: StoredTabTable[];
  diners: StoredDiner[];
  tabLines: StoredLine[];
  tabEvents: TabEvent[];
  nextTabIds: { table: number; tableChange: number; tab: number; diner: number; line: number; event: number };
}

export interface MemorySalesStore extends SalesStore {
  readonly state: MemorySalesState;
}

const copyState = (state: MemorySalesState): MemorySalesState => structuredClone(state);

const cutRowOf = (sale: Sale): CutSaleRow => ({
  id: sale.id,
  business: sale.business,
  actorId: sale.actorId,
  actorName: sale.actorName,
  status: sale.status,
  totalCents: sale.totalCents,
  tipCents: sale.tipCents,
  tipMethod: sale.tipMethod,
  payments: structuredClone(sale.payments),
});

export function createMemorySalesStore({ inventory, products }: { inventory: InventoryStore; products: { listBusiness(business: BusinessId): Promise<Product[]> } }): MemorySalesStore {
  const state: MemorySalesState = {
    sales: [],
    links: new Map(),
    linkChanges: [],
    nextSaleId: 1,
    nextLinkChangeId: 1,
    lastFolio: 0,
    paymentMethods: defaultPaymentMethods(new Date(0)),
    paymentMethodChanges: [],
    cashSetting: null,
    cashSettingChanges: [],
    cashSessions: [],
    cashMovements: [],
    cashCuts: [],
    cashAdjustments: [],
    nextIds: { paymentMethodChange: 1, cashSettingChange: 1, cashSession: 1, cashMovement: 1, cashAdjustment: 1 },
    tables: [],
    tableChanges: [],
    tabs: [],
    tabTables: [],
    diners: [],
    tabLines: [],
    tabEvents: [],
    nextTabIds: { table: 1, tableChange: 1, tab: 1, diner: 1, line: 1, event: 1 },
  };
  const tabOf = (data: MemorySalesState, stored: StoredTab | undefined): Tab | null => {
    if (!stored) return null;
    const tables = data.tabTables
      .filter((entry) => entry.tabId === stored.id)
      .map((entry): TabTable => ({
        tableId: entry.tableId,
        name: data.tables.find((table) => table.id === entry.tableId)?.name ?? '',
        addedAt: entry.addedAt,
        addedById: entry.addedById,
        addedByName: entry.addedByName,
        releasedAt: entry.releasedAt,
        releasedById: entry.releasedById,
        releasedByName: entry.releasedByName,
      }));
    const diners = data.diners
      .filter((diner) => diner.tabId === stored.id)
      .sort((a, b) => a.position - b.position)
      .map((diner): TabDiner => ({ id: diner.id, position: diner.position, name: diner.name, status: diner.status, version: diner.version, saleId: diner.saleId }));
    const lines = data.tabLines
      .filter((line) => line.tabId === stored.id)
      .sort((a, b) => a.id - b.id)
      .map((line): TabLine => {
        const copy: Partial<StoredLine> = { ...line };
        delete copy.tabId;
        // Sin `tabId`, una línea guardada es exactamente una TabLine.
        return copy as TabLine;
      });
    return structuredClone({ ...stored, tables, diners, lines });
  };
  const byPosition = (methods: PaymentMethodRecord[]) => [...methods].sort((a, b) => a.position - b.position || a.code.localeCompare(b.code));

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
    async paymentMethods() {
      return structuredClone(byPosition(data.paymentMethods));
    },
    async paymentMethodHistory(code) {
      return structuredClone(data.paymentMethodChanges.filter((change) => change.methodCode === code).sort((a, b) => b.id - a.id));
    },
    async cashSetting() {
      return structuredClone(data.cashSetting ?? DEFAULT_CASH_SETTING);
    },
    async cashSettingHistory() {
      return structuredClone([...data.cashSettingChanges].sort((a, b) => b.id - a.id));
    },
    async openCashSession() {
      return structuredClone(data.cashSessions.find((session) => session.status === 'abierta') ?? null);
    },
    async cashSessionById(id) {
      return structuredClone(data.cashSessions.find((session) => session.id === id) ?? null);
    },
    async cashSessionByIdempotencyKey(key) {
      return structuredClone(data.cashSessions.find((session) => session.idempotencyKey === key) ?? null);
    },
    async closedCashSessionAt(instant) {
      const time = instant.getTime();
      const found = data.cashSessions.find((session) => session.closedAt !== null && session.openedAt.getTime() <= time && time < session.closedAt.getTime());
      return structuredClone(found ?? null);
    },
    async cashMovements(sessionId) {
      return structuredClone(data.cashMovements.filter((movement) => movement.sessionId === sessionId).sort((a, b) => a.id - b.id));
    },
    async cashMovementByIdempotencyKey(key) {
      return structuredClone(data.cashMovements.find((movement) => movement.idempotencyKey === key) ?? null);
    },
    async cutSales(sessionId) {
      return data.sales.filter((sale) => sale.cashSessionId === sessionId && sale.cashAssignment === 'sesion').map(cutRowOf);
    },
    async cashCut(sessionId) {
      return structuredClone(data.cashCuts.find((cut) => cut.sessionId === sessionId) ?? null);
    },
    async cashCutByIdempotencyKey(key) {
      return structuredClone(data.cashCuts.find((cut) => cut.idempotencyKey === key) ?? null);
    },
    async listCashCuts({ page, pageSize }) {
      const all = [...data.cashCuts].sort((a, b) => b.sessionId - a.sessionId);
      const cuts = all.slice((page - 1) * pageSize, page * pageSize).map((cut) => ({ cut, session: data.cashSessions.find((session) => session.id === cut.sessionId) as CashSession }));
      return { cuts: structuredClone(cuts), total: all.length };
    },
    async cashAdjustments(sessionId) {
      const entries = data.cashAdjustments
        .filter((adjustment) => adjustment.sessionId === sessionId)
        .sort((a, b) => a.id - b.id)
        .flatMap((adjustment) => {
          const sale = data.sales.find((other) => other.id === adjustment.saleId);
          return sale ? [{ ...adjustment, sale: { ...cutRowOf(sale), folio: sale.folio, soldAt: sale.soldAt } }] : [];
        });
      return structuredClone(entries);
    },
    async outOfCutSales({ page, pageSize }) {
      const all = data.sales.filter((sale) => sale.cashAssignment === 'fuera_de_corte').sort((a, b) => b.id - a.id);
      return { sales: structuredClone(all.slice((page - 1) * pageSize, page * pageSize)), total: all.length };
    },
    async diningTables() {
      return structuredClone([...data.tables].sort((a, b) => a.position - b.position || a.id - b.id));
    },
    async tableHistory(tableId) {
      return structuredClone(data.tableChanges.filter((change) => change.tableId === tableId).sort((a, b) => b.id - a.id));
    },
    async tabById(id) {
      return tabOf(data, data.tabs.find((tab) => tab.id === id));
    },
    async tabByIdempotencyKey(key) {
      return tabOf(data, data.tabs.find((tab) => tab.idempotencyKey === key));
    },
    async tabEvents(tabId) {
      return structuredClone(data.tabEvents.filter((entry) => entry.tabId === tabId).sort((a, b) => a.id - b.id));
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
      // La clave de envío y el comensal (`sale.tab_diner_id` UNIQUE, RN-58-3) son únicos, como en MySQL.
      if (data.sales.some((other) => other.idempotencyKey === sale.idempotencyKey || (sale.tab !== null && other.tab?.dinerId === sale.tab.dinerId))) throw new IdempotencyRaceError();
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
    async ensurePaymentMethods() {
      if (data.paymentMethods.length === 0) data.paymentMethods = defaultPaymentMethods(new Date(0));
      return structuredClone(byPosition(data.paymentMethods));
    },
    async insertPaymentMethod(method: PaymentMethodRecord) {
      if (data.paymentMethods.some((other) => other.code === method.code)) throw new IdempotencyRaceError();
      data.paymentMethods.push(structuredClone(method));
    },
    async updatePaymentMethod(method: PaymentMethodRecord, expectedVersion: number) {
      const index = data.paymentMethods.findIndex((other) => other.code === method.code && other.version === expectedVersion);
      if (index < 0) return false;
      data.paymentMethods[index] = structuredClone(method);
      return true;
    },
    async addPaymentMethodChange(change: Parameters<SalesStoreTx['addPaymentMethodChange']>[0]) {
      data.paymentMethodChanges.push({ ...structuredClone(change), id: data.nextIds.paymentMethodChange++ });
    },
    async saveCashSetting(setting: CashSetting, expectedVersion: number) {
      if ((data.cashSetting ?? DEFAULT_CASH_SETTING).version !== expectedVersion) return false;
      data.cashSetting = structuredClone(setting);
      return true;
    },
    async addCashSettingChange(change: Parameters<SalesStoreTx['addCashSettingChange']>[0]) {
      data.cashSettingChanges.push({ ...structuredClone(change), id: data.nextIds.cashSettingChange++ });
    },
    async lockCashSession(id: number) {
      return data.cashSessions.find((session) => session.id === id)?.status ?? null;
    },
    async insertCashSession(session: Parameters<SalesStoreTx['insertCashSession']>[0]) {
      if (data.cashSessions.some((other) => other.status === 'abierta' || other.idempotencyKey === session.idempotencyKey)) throw new IdempotencyRaceError();
      const saved: CashSession = { ...structuredClone(session), id: data.nextIds.cashSession++ };
      data.cashSessions.push(saved);
      return structuredClone(saved);
    },
    async insertCashMovement(movement: Parameters<SalesStoreTx['insertCashMovement']>[0]) {
      if (data.cashMovements.some((other) => other.idempotencyKey === movement.idempotencyKey)) throw new IdempotencyRaceError();
      const saved: CashMovement = { ...structuredClone(movement), id: data.nextIds.cashMovement++ };
      data.cashMovements.push(saved);
      return structuredClone(saved);
    },
    async closeCashSession(id: number, close: Parameters<SalesStoreTx['closeCashSession']>[1]) {
      const session = data.cashSessions.find((other) => other.id === id);
      if (!session || session.status !== 'abierta') return false;
      Object.assign(session, { status: 'cerrada', ...structuredClone(close) });
      return true;
    },
    async insertCashCut(cut: CashCut) {
      if (data.cashCuts.some((other) => other.sessionId === cut.sessionId || other.idempotencyKey === cut.idempotencyKey)) throw new IdempotencyRaceError();
      data.cashCuts.push(structuredClone(cut));
    },
    async insertCashAdjustment(adjustment: Parameters<SalesStoreTx['insertCashAdjustment']>[0]) {
      data.cashAdjustments.push({ ...structuredClone(adjustment), id: data.nextIds.cashAdjustment++ });
    },
    async lockTab(id: number) {
      return data.tabs.some((tab) => tab.id === id);
    },
    async lockTables(ids: readonly number[]) {
      return structuredClone(data.tables.filter((table) => ids.includes(table.id)).sort((a, b) => a.id - b.id));
    },
    async lockAllTables() {
      return structuredClone([...data.tables].sort((a, b) => a.id - b.id));
    },
    async insertTable(table: Parameters<SalesStoreTx['insertTable']>[0]) {
      if (data.tables.some((other) => tableNameKey(other.name) === tableNameKey(table.name))) throw new IdempotencyRaceError();
      const saved: DiningTable = { ...structuredClone(table), id: data.nextTabIds.table++ };
      data.tables.push(saved);
      return structuredClone(saved);
    },
    async updateTable(table: DiningTable) {
      const index = data.tables.findIndex((other) => other.id === table.id);
      if (index >= 0) data.tables[index] = { ...structuredClone(table), openTabId: data.tables[index]?.openTabId ?? null };
    },
    async setTableOccupant(tableId: number, tabId: number | null) {
      const table = data.tables.find((other) => other.id === tableId);
      if (table) table.openTabId = tabId;
    },
    async addTableChanges(changes: Parameters<SalesStoreTx['addTableChanges']>[0]) {
      for (const change of changes) data.tableChanges.push({ ...structuredClone(change), id: data.nextTabIds.tableChange++ });
    },
    async insertTab(tab: NewTab) {
      if (data.tabs.some((other) => other.idempotencyKey === tab.idempotencyKey)) throw new IdempotencyRaceError();
      const id = data.nextTabIds.tab++;
      data.tabs.push({ ...structuredClone(tab), id });
      return id;
    },
    async updateTab(id: number, patch: Parameters<SalesStoreTx['updateTab']>[1]) {
      const tab = data.tabs.find((other) => other.id === id);
      if (tab) Object.assign(tab, structuredClone(patch));
    },
    async addTabTable(tabId: number, entry: Parameters<SalesStoreTx['addTabTable']>[1]) {
      data.tabTables.push({ ...structuredClone(entry), tabId, releasedAt: null, releasedById: null, releasedByName: null });
    },
    async releaseTabTable(tabId: number, tableId: number, release: Parameters<SalesStoreTx['releaseTabTable']>[2]) {
      const entry = data.tabTables.find((other) => other.tabId === tabId && other.tableId === tableId && other.releasedAt === null);
      if (entry) Object.assign(entry, structuredClone(release));
    },
    async insertDiner(tabId: number, diner: Parameters<SalesStoreTx['insertDiner']>[1]) {
      const id = data.nextTabIds.diner++;
      data.diners.push({ ...structuredClone(diner), id, tabId });
      return id;
    },
    async updateDiner(id: number, patch: Parameters<SalesStoreTx['updateDiner']>[1]) {
      const diner = data.diners.find((other) => other.id === id);
      if (diner) Object.assign(diner, structuredClone(patch));
    },
    async insertTabLines(lines: Parameters<SalesStoreTx['insertTabLines']>[0]) {
      return lines.map((line) => {
        const id = data.nextTabIds.line++;
        data.tabLines.push({ ...structuredClone(line), id });
        return id;
      });
    },
    async updateTabLine(id: number, patch: Parameters<SalesStoreTx['updateTabLine']>[1]) {
      const line = data.tabLines.find((other) => other.id === id);
      if (line) Object.assign(line, structuredClone(patch));
    },
    async addTabEvents(events: Parameters<SalesStoreTx['addTabEvents']>[0]) {
      for (const entry of events) data.tabEvents.push({ ...structuredClone(entry), id: data.nextTabIds.event++ });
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
