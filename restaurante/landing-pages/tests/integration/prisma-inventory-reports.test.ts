import { afterEach, describe, expect, it } from 'vitest';

import {
  createInventoryRepository,
  createKardexRepository,
  createRecipeRepository,
  createReportRepository,
  createSupplierRepository,
  formatDecimal,
  verifyKardex,
  type InventoryAuthor,
} from '@restaurante/core/inventory';
import { createPrismaInventoryStore } from '@restaurante/db/prisma-inventory-store';

import { makeDatabase, type TestDatabase } from '../support/database.ts';

/**
 * Reportes del inventario sobre MySQL 8.4 real (REQ-F-053, PR 1): solo lo que depende de las consultas de
 * `prisma-inventory-reports.ts` (rango por fecha de registro con el día del negocio, filtros y paginación, último
 * movimiento antes de un instante, compras por fecha del hecho con sus importes, compras de un artículo con la
 * reversión y autores) y que consultar no escribe nada (CA-14). Las reglas se prueban en
 * `api/tests/unit/inventory-reports.test.ts`. Datos ficticios.
 */

const TZ = 'America/Mexico_City';
const databases: TestDatabase[] = [];
afterEach(async () => {
  while (databases.length > 0) await databases.pop()?.cleanup();
});

const local = (day: string, time: string) => new Date(`${day}T${time}:00-06:00`);
const q3 = (value: bigint) => formatDecimal(value, 3);
const m2 = (value: bigint | null) => (value === null ? null : formatDecimal(value, 2));
const c4 = (value: bigint | null) => (value === null ? null : formatDecimal(value, 4));

async function setup() {
  const database = await makeDatabase();
  databases.push(database);
  const { prisma } = database;
  const user = await prisma.user.create({ data: { username: 'ana', usernameKey: 'ana', displayName: 'Ana', role: 'gerente', passwordHash: 'x', updatedAt: new Date() } });
  const other = await prisma.user.create({ data: { username: 'luis', usernameKey: 'luis', displayName: 'Luis', role: 'admin', passwordHash: 'x', updatedAt: new Date() } });
  const ana: InventoryAuthor = { id: user.id, name: user.displayName };
  const luis: InventoryAuthor = { id: other.id, name: other.displayName };
  const clock = { now: local('2026-11-20', '12:00') };
  const now = () => clock.now;
  const store = createPrismaInventoryStore({ prisma });
  const inventory = createInventoryRepository({ store, now });
  const kardex = createKardexRepository({ store, timeZone: TZ, now });
  const suppliers = createSupplierRepository({ store, now });
  const reports = createReportRepository({ store, timeZone: TZ, now });
  const abarrotes = await inventory.createCategory({ name: 'Abarrotes' }, ana);
  const lacteos = await inventory.createCategory({ name: 'Lácteos' }, ana);
  const masa = await inventory.createItem({ type: 'insumo', categoryId: abarrotes.id, name: 'Masa de maíz', baseUnit: 'kg' }, ana);
  const queso = await inventory.createItem({ type: 'insumo', categoryId: lacteos.id, name: 'Queso', baseUnit: 'kg' }, ana);
  const at = (day: string, time = '12:00') => {
    clock.now = local(day, time);
  };
  return { prisma, store, clock, inventory, kardex, suppliers, reports, ana, luis, at, abarrotes, lacteos, masa, queso };
}

describe('reportes sobre MySQL (REQ-F-053, PR 1)', () => {
  it('Kardex filtrable, valorización al cierre, compras y precios; consultar no escribe nada (CA-14) y verify da 0', async () => {
    const { prisma, store, kardex, suppliers, reports, ana, luis, at, lacteos, masa, queso } = await setup();
    const sol = await suppliers.createSupplier({ name: 'Abarrotes Sol' }, ana);
    const purchase = (itemId: number, occurredOn: string, quantity: string, amount: string, author = ana, supplierId: number | null = null) =>
      kardex.createPurchase({ occurredOn, ...(supplierId === null ? {} : { supplierId }), lines: [{ itemId, quantity, unit: 'kg', amount }] }, author);

    at('2026-11-20');
    await purchase(masa.id, '2026-11-20', '10', '200.00');
    await purchase(queso.id, '2026-11-20', '1', '100.00', ana, sol.id);
    at('2026-11-25', '23:30');
    const late = await purchase(masa.id, '2026-11-25', '5', '125.00', luis, sol.id);
    at('2026-11-26', '00:10');
    const waste = await kardex.createWaste({ occurredOn: '2026-11-26', reason: 'caducidad', lines: [{ itemId: masa.id, quantity: '6', unit: 'kg' }] }, ana);
    at('2026-11-27');
    const wrong = await purchase(queso.id, '2026-11-27', '1', '500.00');
    await kardex.reverseDocument(wrong.document.id, { reason: 'Precio mal capturado' }, ana);
    at('2026-12-02');
    // Registrada en diciembre con fecha del hecho de noviembre.
    const backdated = await kardex.createPurchase(
      {
        occurredOn: '2026-11-28',
        lines: [
          { itemId: queso.id, quantity: '1', unit: 'kg', amount: '121.00' },
          { itemId: masa.id, quantity: '1', unit: 'kg', amount: '20.01' },
        ],
      },
      ana,
    );
    at('2026-12-03');
    const documents = await prisma.inventoryDocument.count();
    const movements = await prisma.inventoryMovement.count();

    // Día del negocio: las 23:30 del 25 y las 00:10 del 26 caen en su día.
    const day25 = await reports.kardex({ from: '2026-11-25', to: '2026-11-25' });
    expect(day25.lines.map((line) => line.documentId)).toEqual([late.document.id]);
    const day26 = await reports.kardex({ from: '2026-11-26', to: '2026-11-26', itemId: String(masa.id) });
    expect([day26.lines.map((line) => q3(line.quantity)), q3(day26.balance?.opening ?? 0n), q3(day26.balance?.closing ?? 0n)]).toEqual([['-6.000'], '15.000', '9.000']);
    const november = { from: '2026-11-01', to: '2026-11-30' };
    expect((await reports.kardex({ ...november, type: 'merma' })).lines.map((line) => line.documentId)).toEqual([waste.document.id]);
    expect((await reports.kardex({ ...november, actorId: String(luis.id) })).lines.map((line) => line.documentId)).toEqual([late.document.id]);
    expect((await reports.kardex({ ...november, categoryId: String(lacteos.id) })).lines.map((line) => [line.type, q3(line.quantity)])).toEqual([
      ['compra', '1.000'],
      ['compra', '1.000'],
      ['reversion', '-1.000'],
    ]);
    expect((await reports.options()).authors.map((author) => author.name)).toEqual(['Ana', 'Luis']);

    // Al cierre del 25: masa 15 kg a 21.6667 y queso 1 kg a 100.
    const closing = await reports.valuation({ date: '2026-11-25' });
    expect(closing.entries.map((entry) => [entry.item.name, q3(entry.quantity), c4(entry.avgCost), m2(entry.value)])).toEqual([
      ['Masa de maíz', '15.000', '21.6667', '325.00'],
      ['Queso', '1.000', '100.0000', '100.00'],
    ]);
    expect(m2(closing.totals.positiveValue)).toBe('425.00');
    const current = await reports.valuation();
    expect(current.totals).toEqual((await kardex.listStock()).totals);

    const bought = await reports.purchases(november);
    expect(bought.rows.map((row) => [row.document.occurredOn, row.supplierName, m2(row.amount), row.reversed])).toEqual([
      ['2026-11-20', null, '200.00', false],
      ['2026-11-20', 'Abarrotes Sol', '100.00', false],
      ['2026-11-25', 'Abarrotes Sol', '125.00', false],
      ['2026-11-27', null, '500.00', true],
      ['2026-11-28', null, '141.01', false],
    ]);
    expect((await reports.purchases({ ...november, supplierId: String(sol.id), itemId: String(masa.id) })).rows.map((row) => row.document.id)).toEqual([late.document.id]);
    expect((await reports.purchases({ ...november, itemId: String(queso.id) })).rows.map((row) => row.document.id)).toContain(backdated.document.id);

    const prices = await reports.priceHistory(queso.id, november);
    expect(prices.entries.map((entry) => [entry.occurredOn, c4(entry.unitCost), entry.reversed, entry.variation && c4(entry.variation.amount)])).toEqual([
      ['2026-11-20', '100.0000', false, null],
      ['2026-11-27', '500.0000', true, null],
      ['2026-11-28', '121.0000', false, '21.0000'],
    ]);

    expect([await prisma.inventoryDocument.count(), await prisma.inventoryMovement.count()]).toEqual([documents, movements]);
    const verify = await verifyKardex({ movementsAfter: (id, seq, limit) => store.read((r) => r.movementsAfter(id, seq, limit)), allStock: () => store.read((r) => r.allStock()) });
    expect(verify.issues).toEqual([]);
  });
});

describe('mermas y consumo sobre MySQL (REQ-F-053, PR 2)', () => {
  it('la marca key_input se guarda y filtra; las sumas agrupadas por artículo separan motivo, reversión, signo, categoría y autor', async () => {
    const { prisma, inventory, kardex, reports, ana, luis, at, abarrotes, lacteos, masa, queso } = await setup();
    const marked = await inventory.updateItem(queso.id, { version: queso.version, name: queso.name, categoryId: lacteos.id, baseUnit: 'kg', keyInput: true }, ana);
    expect([marked.keyInput, (await inventory.listItems({ keyInput: true })).items.map((item) => item.name)]).toEqual([true, ['Queso']]);
    const tomate = await inventory.createItem({ type: 'insumo', categoryId: abarrotes.id, name: 'Tomate', baseUnit: 'kg', keyInput: true }, ana);
    expect((await prisma.inventoryItem.findUniqueOrThrow({ where: { id: tomate.id }, select: { keyInput: true } })).keyInput).toBe(true);

    at('2026-11-20');
    await kardex.createPurchase({ occurredOn: '2026-11-20', lines: [{ itemId: masa.id, quantity: '30', unit: 'kg', amount: '600.00' }, { itemId: queso.id, quantity: '3', unit: 'kg', amount: '10.00' }] }, ana);
    const waste = (itemId: number, reason: string, quantity: string, author = ana) => kardex.createWaste({ occurredOn: '2026-11-20', reason, lines: [{ itemId, quantity, unit: 'kg' }] }, author);
    await waste(masa.id, 'caducidad', '1.5');
    const quesoWaste = await waste(queso.id, 'caducidad', '1', luis);
    await waste(masa.id, 'derrame', '0.25');
    const undone = await waste(masa.id, 'dano', '2');
    await kardex.reverseDocument(undone.document.id, { reason: 'Capturé mal' }, ana);
    await kardex.createInternalUse({ occurredOn: '2026-11-20', reason: 'comida_personal', lines: [{ itemId: queso.id, quantity: '0.5', unit: 'kg' }] }, ana);
    // DEF-002: un consumo interno revertido en el periodo queda neto en 0 (la reversión es una entrada).
    const wrongMeal = await kardex.createInternalUse({ occurredOn: '2026-11-20', reason: 'prueba', lines: [{ itemId: queso.id, quantity: '0.2', unit: 'kg' }] }, ana);
    await kardex.reverseDocument(wrongMeal.document.id, { reason: 'No se usó' }, ana);
    at('2026-12-03');
    const documents = await prisma.inventoryDocument.count();

    const november = { from: '2026-11-01', to: '2026-11-30' };
    const report = await reports.waste(november);
    expect(report.rows.map((row) => [row.reason, row.item.name, q3(row.quantity), m2(row.value)])).toEqual([
      ['caducidad', 'Masa de maíz', '1.500', '30.00'],
      ['caducidad', 'Queso', '1.000', '3.33'],
      ['dano', 'Masa de maíz', '0.000', '0.00'],
      ['derrame', 'Masa de maíz', '0.250', '5.00'],
    ]);
    expect(m2(report.total.value)).toBe('38.33');
    expect((await reports.waste({ ...november, categoryId: String(lacteos.id) })).rows.map((row) => row.item.name)).toEqual(['Queso']);
    expect((await reports.waste({ ...november, actorId: String(luis.id) })).rows.map((row) => [row.item.name, m2(row.value)])).toEqual([['Queso', '3.33']]);
    expect((await reports.waste({ from: '2026-12-01', to: '2026-12-03' })).rows).toEqual([]);

    const consumption = await reports.consumption(november);
    expect(consumption.rows.map((row) => [row.item.name, q3(row.waste.quantity), m2(row.waste.value), q3(row.internalUse.quantity), m2(row.total.value)])).toEqual([
      ['Queso', '1.000', '3.33', '0.500', '5.00'],
      ['Tomate', '0.000', '0.00', '0.000', '0.00'],
    ]);
    expect(report.byItem.filter((entry) => entry.item.keyInput).reduce((sum, entry) => sum + entry.value, 0n)).toBe(consumption.totals.waste.value);
    // La merma revertida en diciembre resta en diciembre, en su columna, y no cambia noviembre.
    at('2026-12-02');
    await kardex.reverseDocument(quesoWaste.document.id, { reason: 'No era merma' }, ana);
    at('2026-12-03');
    expect((await reports.consumption(november)).rows.map((row) => m2(row.waste.value))).toEqual(['3.33', '0.00']);
    const december = await reports.consumption({ from: '2026-12-01', to: '2026-12-03' });
    expect(december.rows.map((row) => [row.item.name, q3(row.waste.quantity), m2(row.waste.value), m2(row.total.value)])).toEqual([
      ['Queso', '-1.000', '-3.33', '-3.33'],
      ['Tomate', '0.000', '0.00', '0.00'],
    ]);
    expect(await prisma.inventoryDocument.count()).toBe(documents + 1);
  });
});

describe('escandallos sobre MySQL (REQ-F-053, PR 3)', () => {
  it('CA-10 y CA-11: hoy da el costo de la receta; a una fecha, la versión, el CPP y el costo de referencia de entonces', async () => {
    const { prisma, store, clock, inventory, kardex, reports, ana, at, abarrotes } = await setup();
    const recipes = createRecipeRepository({ store, now: () => clock.now });
    at('2026-11-02');
    const harina = await inventory.createItem({ type: 'insumo', categoryId: abarrotes.id, name: 'Harina', baseUnit: 'kg' }, ana);
    const gas = await inventory.createItem({ type: 'insumo', categoryId: abarrotes.id, name: 'Gas', baseUnit: 'kg', inventoriable: false, referenceCost: '10' }, ana);
    const taco = await inventory.createItem({ type: 'compuesto', categoryId: abarrotes.id, name: 'Taco', baseUnit: 'pza' }, ana);
    await kardex.createPurchase({ occurredOn: '2026-11-02', lines: [{ itemId: harina.id, quantity: '10', unit: 'kg', amount: '200.00' }] }, ana);
    const line = (ingredientId: number, quantity: string) => ({ ingredientId, quantity, unit: 'kg', wastePercent: '0' });
    // Guardada a las 23:30 del 10/11: cuenta en el cierre de ese día.
    at('2026-11-10', '23:30');
    const v1 = await recipes.saveVersion(taco.id, { baseVersionId: null, yieldQuantity: '1', lines: [line(harina.id, '0.1'), line(gas.id, '0.05')] }, ana);
    at('2026-11-11', '00:10');
    await kardex.createPurchase({ occurredOn: '2026-11-11', lines: [{ itemId: harina.id, quantity: '10', unit: 'kg', amount: '400.00' }] }, ana);
    await inventory.updateItem(gas.id, { version: gas.version, name: gas.name, categoryId: abarrotes.id, baseUnit: 'kg', referenceCost: '20' }, ana);
    const v2 = await recipes.saveVersion(taco.id, { baseVersionId: v1.version.id, yieldQuantity: '1', lines: [line(harina.id, '0.2'), line(gas.id, '0.05')] }, ana);
    at('2026-12-03');
    const documents = await prisma.inventoryDocument.count();

    const today = await reports.costSheet(taco.id);
    expect([today.current?.version.id, c4(today.current?.cost.unitCost ?? null), c4((await recipes.getRecipe(taco.id)).current?.cost.unitCost ?? null)]).toEqual([v2.version.id, '7.0000', '7.0000']);
    const past = await reports.costSheet(taco.id, { date: '2026-11-10' });
    expect([past.current?.version.id, past.current?.cost.lines.map((entry) => [c4(entry.unitCost), entry.source]), c4(past.current?.cost.unitCost ?? null)]).toEqual([
      v1.version.id,
      [
        ['20.0000', 'cpp'],
        ['10.0000', 'referencia'],
      ],
      '2.5000',
    ]);
    expect((await reports.costSheets({ date: '2026-11-09' })).entries).toEqual([]);
    expect((await reports.costSheets({ date: '2026-11-10' })).entries.map((entry) => entry.item.name)).toEqual(['Taco']);
    expect(await prisma.inventoryDocument.count()).toBe(documents);
  });
});
