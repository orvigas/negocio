import { afterEach, describe, expect, it } from 'vitest';

import {
  CashClosedDuringSaleError,
  CashSessionClosedError,
  DinerChargedError,
  TabChangedError,
  TableOccupiedError,
  createCashRepository,
  createSaleRepository,
  createTabRepository,
  createTableRepository,
  unitKeyOf,
  type DiningTable,
  type Tab,
} from '@restaurante/core/sales';
import { createPrismaSalesStore } from '@restaurante/db/prisma-sales-store';

import { makeDatabase, type TestDatabase } from '../support/database.ts';

/**
 * Mesas y cuentas sobre MySQL 8.4 real (REQ-F-058, DT-58-3 a DT-58-5): solo lo que depende de la base. Aperturas
 * simultáneas en la misma mesa dejan una sola cuenta (CA-58-3); el cobro de un comensal contra el movimiento de su
 * línea se serializa en la cuenta (CA-58-8); cobros simultáneos con el Z quedan en la sesión o se rechazan sin
 * escribir nada, con el folio sin huecos; y ninguna combinación de candados (cuenta → mesas → caja → folio)
 * termina en interbloqueo. Las reglas de la cuenta se prueban con los stores en memoria
 * (`api/tests/unit/tabs.test.ts`).
 */

const TZ = 'America/Mexico_City';
const databases: TestDatabase[] = [];
afterEach(async () => {
  while (databases.length > 0) await databases.pop()?.cleanup();
});

async function setup() {
  const database = await makeDatabase();
  databases.push(database);
  const { prisma } = database;
  const user = (username: string, displayName: string) => prisma.user.create({ data: { username, usernameKey: username, displayName, role: 'cajero', passwordHash: 'x', updatedAt: new Date() } });
  const [carlos, luz] = [await user('carlos', 'Carlos'), await user('luz', 'Luz')];
  const store = createPrismaSalesStore({ prisma });
  const tables = createTableRepository({ store });
  const tabs = createTabRepository({ store, timeZone: TZ, cashRequired: true });
  const sales = createSaleRepository({ store, timeZone: TZ, cashRequired: true });
  const cash = createCashRepository({ store, timeZone: TZ });
  const agua = await prisma.product.create({ data: { business: 'molotes', category: 'bebida', slug: 'agua', name: 'Agua', priceCents: 2500, position: 1, updatedAt: new Date() } });
  const actors = { carlos: { id: carlos.id, name: carlos.displayName }, luz: { id: luz.id, name: luz.displayName } };
  const mesas: DiningTable[] = [];
  for (let index = 1; index <= 8; index += 1) mesas.push(await tables.create({ name: `Mesa ${index}` }, actors.carlos));
  const mesa = (index: number) => mesas[index]?.id ?? 0;
  /** Cuenta en la mesa con `diners` comensales y un agua cada uno. */
  const tabWith = async (tableIndex: number, requestId: string, diners = 1): Promise<Tab> => {
    let { tab } = await tabs.open({ tableId: mesa(tableIndex), business: 'molotes' }, actors.carlos, { requestId });
    for (let index = 1; index < diners; index += 1) tab = await tabs.addDiner(tab.id, { version: tab.version }, actors.carlos);
    for (const diner of tab.diners) tab = await tabs.addLines(tab.id, diner.id, { dinerVersion: 1, lines: [{ unitKey: unitKeyOf(agua.id), quantity: 1 }] }, actors.carlos);
    return tab;
  };
  const chargeFirst = (tab: Tab, requestId: string) => {
    const diner = tab.diners[0];
    return tabs.charge(tab.id, diner?.id ?? 0, { dinerVersion: diner?.version, payments: [{ method: 'efectivo', amountCents: 2500 }] }, actors.luz, { requestId });
  };
  const sellDirect = (requestId: string) =>
    sales.create({ business: 'molotes', lines: [{ unitKey: unitKeyOf(agua.id), quantity: 1 }], payments: [{ method: 'efectivo', amountCents: 2500 }], expectedTotalCents: 2500 }, actors.carlos, { requestId, canManage: false });
  const openCash = (requestId: string) => cash.open({ count: { pieces: {} } }, actors.carlos, { requestId });
  return { prisma, tables, tabs, cash, actors, mesa, tabWith, chargeFirst, sellDirect, openCash };
}

const rejectionsOf = (results: PromiseSettledResult<unknown>[]): unknown[] => results.flatMap((result) => (result.status === 'rejected' ? [result.reason as unknown] : []));

describe('mesas y cuentas en MySQL (REQ-F-058)', () => {
  it('CA-58-3: aperturas simultáneas en la misma mesa dejan una sola cuenta; un doble envío simultáneo, también', async () => {
    const { prisma, tabs, tables, actors, mesa } = await setup();
    const results = await Promise.allSettled(Array.from({ length: 5 }, (_, index) => tabs.open({ tableId: mesa(0) }, index % 2 === 0 ? actors.carlos : actors.luz, { requestId: `apertura-carrera-${String(index).padStart(3, '0')}` })));
    expect(results.filter((result) => result.status === 'fulfilled')).toHaveLength(1);
    expect(rejectionsOf(results).every((reason) => reason instanceof TableOccupiedError)).toBe(true);
    const doubles = await Promise.all(Array.from({ length: 3 }, () => tabs.open({ tableId: mesa(1) }, actors.carlos, { requestId: 'apertura-doble-clic-01' })));
    expect(doubles.map((result) => result.replayed).sort()).toEqual([false, true, true]);
    expect(new Set(doubles.map((result) => result.tab.id)).size).toBe(1);
    expect(await prisma.tab.count()).toBe(2);
    expect([(await tables.get(mesa(0))).openTabId !== null, (await tables.get(mesa(1))).openTabId]).toEqual([true, doubles[0]?.tab.id]);
  });

  it('CA-58-8: cobrar a un comensal mientras otro mueve su línea: o se cobra y el movimiento se rechaza, o al revés; nunca dos veces', async () => {
    const { prisma, tabs, actors, tabWith, chargeFirst, openCash } = await setup();
    await openCash('apertura-caja-000001');
    const races = [];
    for (let index = 0; index < 4; index += 1) {
      const tab = await tabWith(index, `apertura-cuenta-${String(index).padStart(3, '0')}`, 2);
      const [first, second] = tab.diners;
      const line = tab.lines.find((entry) => entry.dinerId === first?.id);
      races.push(
        Promise.allSettled([
          chargeFirst(tab, `cobro-carrera-${String(index).padStart(5, '0')}`),
          tabs.moveLine(tab.id, line?.id ?? 0, { toDinerId: second?.id, dinerVersion: first?.version, toDinerVersion: second?.version }, actors.carlos),
        ]).then(async (results) => ({ tab, results, after: await tabs.get(tab.id) })),
      );
    }
    for (const { tab, results, after } of await Promise.all(races)) {
      const [charge, move] = results;
      expect(charge?.status === 'fulfilled' ? move?.status : charge?.status).toBe('rejected');
      expect(rejectionsOf(results).every((reason) => reason instanceof TabChangedError || reason instanceof DinerChargedError)).toBe(true);
      const firstDiner = after.diners[0];
      const moved = after.lines.find((entry) => entry.id === tab.lines[0]?.id);
      // La línea queda con un solo comensal: el cobrado (si ganó el cobro) o el de destino (si ganó el movimiento).
      expect(moved?.dinerId).toBe(charge?.status === 'fulfilled' ? firstDiner?.id : after.diners[1]?.id);
      expect(firstDiner?.status).toBe(charge?.status === 'fulfilled' ? 'cobrado' : 'pendiente');
    }
    const saleLines = await prisma.saleLine.count();
    expect(saleLines).toBe(await prisma.tabDiner.count({ where: { status: 'cobrado' } }));
  });

  it('cobros simultáneos con el Z quedan en la sesión o se rechazan sin tocar la cuenta, y el folio sigue sin huecos', async () => {
    const { prisma, cash, actors, tabWith, chargeFirst, sellDirect, openCash } = await setup();
    const { session } = await openCash('apertura-caja-000002');
    const pending = [];
    for (let index = 0; index < 6; index += 1) pending.push(await tabWith(index, `apertura-z-${String(index).padStart(6, '0')}`));
    const results = await Promise.allSettled([
      ...pending.slice(0, 3).map((tab, index) => chargeFirst(tab, `cobro-z-${String(index).padStart(8, '0')}`)),
      sellDirect('venta-directa-z-0001'),
      cash.close({ sessionId: session.id, cash: { pieces: {} }, amounts: { tarjeta: 0, vales: 0 } }, actors.carlos, { requestId: 'corte-cuentas-000001' }),
      ...pending.slice(3).map((tab, index) => chargeFirst(tab, `cobro-z-${String(index + 3).padStart(8, '0')}`)),
      sellDirect('venta-directa-z-0002'),
    ]);
    const close = results[4];
    if (close?.status !== 'fulfilled' || !('cut' in close.value)) throw new Error('El Z no se confirmó');
    expect(rejectionsOf(results).every((reason) => reason instanceof CashClosedDuringSaleError || reason instanceof CashSessionClosedError)).toBe(true);
    const rows = await prisma.sale.findMany({ orderBy: { folio: 'asc' }, select: { folio: true, cashSessionId: true, tabDinerId: true } });
    expect(rows.every((row) => row.cashSessionId === session.id)).toBe(true);
    expect(close.value.cut.saleCount).toBe(rows.length);
    expect(rows.map((row) => row.folio)).toEqual(Array.from({ length: rows.length }, (_, index) => index + 1));
    // Un cobro rechazado no deja nada: su comensal sigue pendiente y su cuenta abierta, para la sesión siguiente.
    const charged = new Set(rows.flatMap((row) => (row.tabDinerId === null ? [] : [row.tabDinerId])));
    const diners = await prisma.tabDiner.findMany({ include: { tab: { select: { status: true } } } });
    expect(diners.every((diner) => (charged.has(diner.id) ? diner.status === 'cobrado' && diner.tab.status === 'cerrada' : diner.status === 'pendiente' && diner.tab.status === 'abierta'))).toBe(true);
  });

  it('DT-58-5: abrir, mover, juntar, cobrar y cancelar a la vez sobre las mismas mesas no termina en interbloqueo', async () => {
    const { prisma, tabs, actors, mesa, tabWith, chargeFirst, openCash } = await setup();
    await openCash('apertura-caja-000003');
    const a = await tabWith(0, 'apertura-mezcla-0000', 2);
    const b = await tabWith(1, 'apertura-mezcla-0001');
    const c = await tabWith(2, 'apertura-mezcla-0002');
    // Varias transacciones compiten por las mesas 4 y 5 (libres) y por las cuentas a, b y c.
    const results = await Promise.allSettled([
      tabs.changeTables(a.id, { action: 'agregar', tableId: mesa(3), version: a.version }, actors.carlos),
      tabs.changeTables(b.id, { action: 'mover', tableId: mesa(3), version: b.version }, actors.luz),
      tabs.open({ tableId: mesa(3) }, actors.luz, { requestId: 'apertura-mezcla-0003' }),
      tabs.changeTables(c.id, { action: 'agregar', tableId: mesa(4), version: c.version }, actors.carlos),
      tabs.changeTables(a.id, { action: 'agregar', tableId: mesa(4), version: a.version }, actors.luz),
      chargeFirst(a, 'cobro-mezcla-000001'),
      chargeFirst(b, 'cobro-mezcla-000002'),
      tabs.cancel(c.id, { reason: 'Se fueron', version: c.version }, actors.carlos, { canManage: true }),
    ]);
    // Solo conflictos de dominio (409): ningún interbloqueo ni espera agotada (503).
    expect(rejectionsOf(results).every((reason) => reason instanceof TableOccupiedError || reason instanceof TabChangedError)).toBe(true);
    // Cada mesa ocupada apunta a una cuenta abierta que la tiene vigente.
    const occupied = await prisma.diningTable.findMany({ where: { openTabId: { not: null } }, include: { openTab: { include: { tables: { where: { releasedAt: null } } } } } });
    for (const table of occupied) {
      expect(table.openTab?.status).toBe('abierta');
      expect(table.openTab?.tables.map((entry) => entry.tableId)).toContain(table.id);
    }
    expect(await prisma.tabTable.count({ where: { releasedAt: null, tab: { status: { not: 'abierta' } } } })).toBe(0);
  });
});
