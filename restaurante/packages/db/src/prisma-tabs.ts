import { IdempotencyRaceError } from '@restaurante/core/inventory';
import {
  TABLE_CHANGE_ACTIONS,
  TAB_DINER_STATUSES,
  TAB_EVENT_ACTIONS,
  TAB_LINE_STATUSES,
  TAB_STATUSES,
  tableNameKey,
  type DiningTable,
  type SaleUnitKind,
  type SalesStoreReader,
  type SalesStoreTx,
  type Tab,
  type TabDinerStatus,
  type TabEventAction,
  type TabLineStatus,
  type TabStatus,
  type TableChangeAction,
} from '@restaurante/core/sales';

import { isUniqueViolation } from './errors.ts';
import { fromDateColumn, toDateColumn } from './prisma-kardex.ts';
import type { Prisma } from './generated/prisma/client.ts';

/**
 * Mesas y cuentas sobre Prisma/MySQL (REQ-F-058): parte del store de ventas, sobre sus mismas transacciones
 * (READ COMMITTED con candados de fila en orden; DT-58-5).
 *
 * - La cuenta se bloquea con `SELECT … FOR UPDATE` (primer candado) y las mesas, juntas y por id ascendente.
 * - La ocupación de una mesa es `dining_table.open_tab_id` (DT-58-3); solo la escriben las cuentas.
 * - Nada se borra (RN-58-6); historiales y mesas de la venta son solo altas (`npm run lint` lo impone).
 * - Una clave única repetida (apertura o nombre de mesa) es IdempotencyRaceError.
 */

type Tx = Prisma.TransactionClient;
type TabReader = Pick<SalesStoreReader, 'diningTables' | 'tableHistory' | 'tabById' | 'tabByIdempotencyKey' | 'tabEvents'>;
type TabTx = Pick<
  SalesStoreTx,
  | 'lockTab'
  | 'lockTables'
  | 'lockAllTables'
  | 'insertTable'
  | 'updateTable'
  | 'setTableOccupant'
  | 'addTableChanges'
  | 'insertTab'
  | 'updateTab'
  | 'addTabTable'
  | 'releaseTabTable'
  | 'insertDiner'
  | 'updateDiner'
  | 'insertTabLines'
  | 'updateTabLine'
  | 'addTabEvents'
>;

const TAB_INCLUDE = {
  tables: { orderBy: { id: 'asc' }, include: { table: { select: { name: true } } } },
  diners: { orderBy: { position: 'asc' } },
  lines: { orderBy: { id: 'asc' } },
} as const satisfies Prisma.TabInclude;
type TabRow = Prisma.TabGetPayload<{ include: typeof TAB_INCLUDE }>;
type TableRow = Prisma.DiningTableGetPayload<object>;

const UNIT_KINDS: readonly SaleUnitKind[] = ['pieza', 'orden', 'unidad', 'variante'];

/** Valor de una lista cerrada leído de la base: uno desconocido (de una versión posterior) no rompe la lectura. */
function oneOf<T extends string>(list: readonly T[], value: string, fallback: T): T {
  return (list as readonly string[]).includes(value) ? (value as T) : fallback;
}

const toTable = (row: TableRow): DiningTable => ({
  id: row.id,
  name: row.name,
  position: row.position,
  active: row.active,
  openTabId: row.openTabId,
  version: row.version,
  updatedAt: row.updatedAt,
  updatedById: row.updatedById,
  updatedByName: row.updatedByName,
});

function toTab(row: TabRow): Tab {
  return {
    id: row.id,
    business: row.business,
    status: oneOf<TabStatus>(TAB_STATUSES, row.status, 'cerrada'),
    businessDate: fromDateColumn(row.businessDate),
    openedAt: row.openedAt,
    openedById: row.openedById,
    openedByName: row.openedByName,
    closedAt: row.closedAt,
    cancelledAt: row.cancelledAt,
    cancelledById: row.cancelledById,
    cancelledByName: row.cancelledByName,
    cancelReason: row.cancelReason,
    version: row.version,
    idempotencyKey: row.idempotencyKey,
    requestHash: row.requestHash,
    tables: row.tables.map((entry) => ({
      tableId: entry.tableId,
      name: entry.table.name,
      addedAt: entry.addedAt,
      addedById: entry.addedById,
      addedByName: entry.addedByName,
      releasedAt: entry.releasedAt,
      releasedById: entry.releasedById,
      releasedByName: entry.releasedByName,
    })),
    diners: row.diners.map((diner) => ({
      id: diner.id,
      position: diner.position,
      name: diner.name,
      status: oneOf<TabDinerStatus>(TAB_DINER_STATUSES, diner.status, 'quitado'),
      version: diner.version,
      saleId: diner.saleId,
    })),
    lines: row.lines.map((line) => ({
      id: line.id,
      dinerId: line.dinerId,
      unitKey: line.unitKey,
      productId: line.productId,
      unitKind: oneOf<SaleUnitKind>(UNIT_KINDS, line.unitKind, 'unidad'),
      productName: line.productName,
      unitLabel: line.unitLabel,
      variantItemId: line.variantItemId,
      variantName: line.variantName,
      quantity: line.quantity,
      priceCents: line.priceCents,
      amountCents: line.amountCents,
      status: oneOf<TabLineStatus>(TAB_LINE_STATUSES, line.status, 'quitada'),
      addedAt: line.addedAt,
      addedById: line.addedById,
      addedByName: line.addedByName,
      removedAt: line.removedAt,
      removedById: line.removedById,
      removedByName: line.removedByName,
      removeReason: line.removeReason,
    })),
  };
}

export function tabReaderOn(client: Tx): TabReader {
  return {
    async diningTables() {
      return (await client.diningTable.findMany({ orderBy: [{ position: 'asc' }, { id: 'asc' }] })).map(toTable);
    },
    async tableHistory(tableId) {
      const rows = await client.diningTableChange.findMany({ where: { tableId }, orderBy: { id: 'desc' } });
      return rows.map((row) => ({ ...row, action: oneOf<TableChangeAction>(TABLE_CHANGE_ACTIONS, row.action, 'renombre') }));
    },
    async tabById(id) {
      const row = await client.tab.findUnique({ where: { id }, include: TAB_INCLUDE });
      return row ? toTab(row) : null;
    },
    async tabByIdempotencyKey(key) {
      const row = await client.tab.findUnique({ where: { idempotencyKey: key }, include: TAB_INCLUDE });
      return row ? toTab(row) : null;
    },
    async tabEvents(tabId) {
      const rows = await client.tabEvent.findMany({ where: { tabId }, orderBy: { id: 'asc' } });
      return rows.map((row) => ({ ...row, action: oneOf<TabEventAction>(TAB_EVENT_ACTIONS, row.action, 'abierta') }));
    },
  };
}

async function insertOnce<T>(task: () => Promise<T>): Promise<T> {
  try {
    return await task();
  } catch (err) {
    if (isUniqueViolation(err)) throw new IdempotencyRaceError();
    throw err;
  }
}

export function tabTxOn(tx: Tx): TabTx {
  const lockedTables = async (ids: readonly number[]): Promise<DiningTable[]> => {
    if (ids.length === 0) return [];
    return (await tx.diningTable.findMany({ where: { id: { in: [...ids] } }, orderBy: { id: 'asc' } })).map(toTable);
  };
  return {
    async lockTab(id) {
      const rows = await tx.$queryRaw<{ id: number }[]>`SELECT id FROM tab WHERE id = ${id} FOR UPDATE`;
      return rows.length > 0;
    },
    async lockTables(ids) {
      const sorted = [...new Set(ids)].sort((a, b) => a - b);
      // Una a una y en orden ascendente: el orden de los candados es explícito (DT-58-5).
      for (const id of sorted) await tx.$queryRaw`SELECT id FROM dining_table WHERE id = ${id} FOR UPDATE`;
      return lockedTables(sorted);
    },
    async lockAllTables() {
      const rows = await tx.$queryRaw<{ id: number }[]>`SELECT id FROM dining_table ORDER BY id FOR UPDATE`;
      return lockedTables(rows.map((row) => Number(row.id)));
    },
    async insertTable(table) {
      return toTable(await insertOnce(() => tx.diningTable.create({ data: { ...table, nameKey: tableNameKey(table.name) } })));
    },
    async updateTable(table) {
      await tx.diningTable.update({
        where: { id: table.id },
        data: {
          name: table.name,
          nameKey: tableNameKey(table.name),
          position: table.position,
          active: table.active,
          version: table.version,
          updatedAt: table.updatedAt,
          updatedById: table.updatedById,
          updatedByName: table.updatedByName,
        },
      });
    },
    async setTableOccupant(tableId, tabId) {
      await tx.diningTable.update({ where: { id: tableId }, data: { openTabId: tabId } });
    },
    async addTableChanges(changes) {
      if (changes.length > 0) await tx.diningTableChange.createMany({ data: [...changes] });
    },
    async insertTab(tab) {
      const row = await insertOnce(() => tx.tab.create({ data: { ...tab, businessDate: toDateColumn(tab.businessDate) }, select: { id: true } }));
      return row.id;
    },
    async updateTab(id, patch) {
      await tx.tab.update({ where: { id }, data: patch });
    },
    async addTabTable(tabId, entry) {
      await tx.tabTable.create({ data: { tabId, ...entry } });
    },
    async releaseTabTable(tabId, tableId, release) {
      await tx.tabTable.updateMany({ where: { tabId, tableId, releasedAt: null }, data: release });
    },
    async insertDiner(tabId, diner) {
      return (await tx.tabDiner.create({ data: { tabId, ...diner }, select: { id: true } })).id;
    },
    async updateDiner(id, patch) {
      await tx.tabDiner.update({ where: { id }, data: patch });
    },
    async insertTabLines(lines) {
      const ids: number[] = [];
      for (const line of lines) ids.push((await tx.tabLine.create({ data: line, select: { id: true } })).id);
      return ids;
    },
    async updateTabLine(id, patch) {
      await tx.tabLine.update({ where: { id }, data: patch });
    },
    async addTabEvents(events) {
      if (events.length > 0) await tx.tabEvent.createMany({ data: [...events] });
    },
  };
}
