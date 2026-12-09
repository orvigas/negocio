import { describe, expect, it } from 'vitest';

import {
  InventoryValidationError,
  ItemNotFoundError,
  createInventoryRepository,
  createCountRepository,
  createKardexRepository,
  createMemoryInventoryStore,
  createRecipeRepository,
  createReportRepository,
  createSupplierRepository,
  formatDecimal,
} from '@restaurante/core/inventory';

/**
 * Reportes del inventario (REQ-F-053, PR 1) sobre el store en memoria: Kardex filtrable con saldos y día local,
 * valorización actual y al cierre de un día, compras por fecha del hecho y evolución de precios, y filtros
 * inválidos. Las consultas de MySQL se prueban en `landing-pages/tests/integration/prisma-inventory-reports.test.ts`
 * y el acceso por rol en `admin-inventory-kardex-api.test.ts`. Datos ficticios.
 */

const TZ = 'America/Mexico_City';
const ANA = { id: 7, name: 'Ana Gerente' };
const LUIS = { id: 8, name: 'Luis Admin' };
const q3 = (value: bigint) => formatDecimal(value, 3);
const c4 = (value: bigint | null) => (value === null ? null : formatDecimal(value, 4));
const m2 = (value: bigint | null) => (value === null ? null : formatDecimal(value, 2));

/** Instante UTC de una hora local de Ciudad de México (UTC-6, sin horario de verano). */
const local = (day: string, time: string) => new Date(`${day}T${time}:00-06:00`);

async function setup() {
  const clock = { now: local('2026-11-20', '12:00') };
  const now = () => clock.now;
  const store = createMemoryInventoryStore();
  const inventory = createInventoryRepository({ store, now });
  const kardex = createKardexRepository({ store, timeZone: TZ, now });
  const suppliers = createSupplierRepository({ store, now });
  const reports = createReportRepository({ store, timeZone: TZ, now });
  const abarrotes = await inventory.createCategory({ name: 'Abarrotes' }, ANA);
  const lacteos = await inventory.createCategory({ name: 'Lácteos' }, ANA);
  const masa = await inventory.createItem({ type: 'insumo', categoryId: abarrotes.id, name: 'Masa de maíz', baseUnit: 'kg' }, ANA);
  const queso = await inventory.createItem({ type: 'insumo', categoryId: lacteos.id, name: 'Queso', baseUnit: 'kg' }, ANA);
  const at = (day: string, time = '12:00') => {
    clock.now = local(day, time);
  };
  const purchase = (itemId: number, occurredOn: string, quantity: string, amount: string, author = ANA, supplierId?: number) =>
    kardex.createPurchase({ occurredOn, ...(supplierId === undefined ? {} : { supplierId }), lines: [{ itemId, quantity, unit: 'kg', amount }] }, author);
  return { clock, at, store, inventory, kardex, suppliers, reports, abarrotes, lacteos, masa, queso, purchase };
}

async function fieldsOf(promise: Promise<unknown>): Promise<Record<string, string>> {
  const error: unknown = await promise.then(
    () => null,
    (err: unknown) => err,
  );
  expect(error).toBeInstanceOf(InventoryValidationError);
  return (error as InventoryValidationError).fields;
}

describe('Kardex filtrable (REQ-F-053, RF-T5-2)', () => {
  it('CA-3: un movimiento de las 23:30 cae en ese día y uno de las 00:10 en el siguiente (hora del negocio)', async () => {
    const { at, kardex, reports, masa, purchase } = await setup();
    at('2026-11-30', '23:30');
    await purchase(masa.id, '2026-11-30', '5', '125.00');
    at('2026-12-01', '00:10');
    await kardex.createWaste({ occurredOn: '2026-12-01', reason: 'caducidad', lines: [{ itemId: masa.id, quantity: '1', unit: 'kg' }] }, ANA);
    at('2026-12-03');

    const nov30 = await reports.kardex({ from: '2026-11-30', to: '2026-11-30' });
    expect(nov30.lines.map((line) => [line.type, q3(line.quantity)])).toEqual([['compra', '5.000']]);
    const dec1 = await reports.kardex({ from: '2026-12-01', to: '2026-12-01' });
    expect(dec1.lines.map((line) => [line.type, q3(line.quantity)])).toEqual([['merma', '-1.000']]);
  });

  it('CA-2: solo los movimientos del rango, saldo al inicio + Σ cantidades = saldo al final, y filtros por tipo, usuario, documento y categoría', async () => {
    const { at, kardex, reports, masa, queso, lacteos, purchase } = await setup();
    at('2026-11-20');
    await purchase(masa.id, '2026-11-20', '10', '200.00');
    at('2026-11-25');
    const inside = await purchase(masa.id, '2026-11-25', '5', '125.00', LUIS);
    await purchase(queso.id, '2026-11-25', '2', '180.00');
    at('2026-11-27');
    const waste = await kardex.createWaste({ occurredOn: '2026-11-27', reason: 'caducidad', lines: [{ itemId: masa.id, quantity: '3', unit: 'kg' }] }, ANA);
    at('2026-12-02');
    await purchase(masa.id, '2026-12-02', '4', '80.00');
    at('2026-12-03');

    const report = await reports.kardex({ from: '2026-11-21', to: '2026-11-30', itemId: String(masa.id) });
    expect(report.lines.map((line) => [line.documentId, q3(line.quantity), line.itemName])).toEqual([
      [inside.document.id, '5.000', 'Masa de maíz'],
      [waste.document.id, '-3.000', 'Masa de maíz'],
    ]);
    expect(report.balance && [q3(report.balance.opening), q3(report.balance.closing)]).toEqual(['10.000', '12.000']);
    const sum = report.lines.reduce((total, line) => total + line.quantity, 0n);
    expect(report.balance && report.balance.opening + sum).toBe(report.balance?.closing);

    const all = { from: '2026-11-01', to: '2026-12-03' };
    expect((await reports.kardex({ ...all, type: 'merma' })).lines.map((line) => line.documentId)).toEqual([waste.document.id]);
    expect((await reports.kardex({ ...all, actorId: String(LUIS.id) })).lines.map((line) => line.documentId)).toEqual([inside.document.id]);
    expect((await reports.kardex({ ...all, documentId: String(inside.document.id) })).lines.map((line) => line.documentId)).toEqual([inside.document.id]);
    expect((await reports.kardex({ ...all, categoryId: String(lacteos.id) })).lines.map((line) => line.itemName)).toEqual(['Queso']);
    // Sin artículo filtrado no hay saldos; por defecto, el mes en curso.
    const month = await reports.kardex();
    expect([month.range, month.balance, month.lines.length]).toEqual([{ from: '2026-12-01', to: '2026-12-03' }, null, 1]);
  });

  it('CA-12: fecha futura, desde > hasta, más de 366 días, fecha mal escrita e ids que no existen son errores en su campo', async () => {
    const { at, reports } = await setup();
    at('2026-12-03');
    expect(await fieldsOf(reports.kardex({ from: '2026-12-01', to: '2026-12-04' }))).toHaveProperty('to');
    expect(await fieldsOf(reports.kardex({ from: '2026-12-02', to: '2026-12-01' }))).toHaveProperty('from');
    expect(await fieldsOf(reports.kardex({ from: '2025-12-01', to: '2026-12-03' }))).toHaveProperty('from');
    expect(await fieldsOf(reports.kardex({ from: '2026-02-30' }))).toHaveProperty('from');
    expect(Object.keys(await fieldsOf(reports.kardex({ itemId: '999', categoryId: '999', actorId: '999', documentId: '999' }))).sort()).toEqual(['actorId', 'categoryId', 'documentId', 'itemId']);
    expect(Object.keys(await fieldsOf(reports.kardex({ type: 'regalo', page: '0' }))).sort()).toEqual(['page', 'type']);
    expect(await fieldsOf(reports.valuation({ date: '2026-12-04' }))).toHaveProperty('date');
    expect(await fieldsOf(reports.purchases({ itemId: 'x' }))).toHaveProperty('itemId');
    expect(await fieldsOf(reports.purchases({ supplierId: '999' }))).toHaveProperty('supplierId');
    await expect(reports.priceHistory(999)).rejects.toBeInstanceOf(ItemNotFoundError);
    // REQ-F-055 (R-3): los errores de formato y las referencias que no existen, en la misma respuesta.
    expect(Object.keys(await fieldsOf(reports.kardex({ from: '2026-02-30', itemId: '999' }))).sort()).toEqual(['from', 'itemId']);
    expect(Object.keys(await fieldsOf(reports.purchases({ page: '0', supplierId: '999' }))).sort()).toEqual(['page', 'supplierId']);
    expect(Object.keys(await fieldsOf(reports.waste({ to: 'x', categoryId: '999' }))).sort()).toEqual(['categoryId', 'to']);
    expect(Object.keys(await fieldsOf(reports.consumption({ from: 'x', categoryId: '999' }))).sort()).toEqual(['categoryId', 'from']);
    expect(Object.keys(await fieldsOf(reports.priceHistory(999, { from: 'x' }))).sort()).toEqual(['from', 'itemId']);
    // Un id con formato inválido solo da su error de formato.
    expect(await fieldsOf(reports.kardex({ from: '2026-02-30', itemId: 'x' }))).toEqual({ from: 'Escribe una fecha válida.', itemId: 'Elige un artículo de la lista.' });
    // 366 días exactos sí caben.
    await expect(reports.kardex({ from: '2025-12-03', to: '2026-12-03' })).resolves.toMatchObject({ range: { from: '2025-12-03', to: '2026-12-03' } });
  });
});

describe('valorización (REQ-F-053, RF-T5-3)', () => {
  it('CA-4: la actual cuadra con Existencias; Σ subtotales por categoría y por tipo = total (negativos y sin costo aparte)', async () => {
    const { at, inventory, kardex, reports, abarrotes, masa, queso, purchase } = await setup();
    at('2026-12-01');
    await purchase(masa.id, '2026-12-01', '3', '100.00');
    await purchase(queso.id, '2026-12-01', '3', '10.00');
    const sal = await inventory.createItem({ type: 'insumo', categoryId: abarrotes.id, name: 'Sal', baseUnit: 'kg' }, ANA);
    await purchase(sal.id, '2026-12-01', '1', '12.00');
    await kardex.createAdjustment({ occurredOn: '2026-12-01', reason: 'error_captura', lines: [{ itemId: sal.id, direction: 'salida', quantity: '3', unit: 'kg' }] }, ANA);
    await inventory.createItem({ type: 'insumo', categoryId: abarrotes.id, name: 'Azúcar', baseUnit: 'kg' }, ANA);

    const [report, stock] = await Promise.all([reports.valuation(), kardex.listStock()]);
    expect(report.date).toBeNull();
    expect(report.entries.map((entry) => [entry.item.name, m2(entry.value)])).toEqual(stock.entries.map((entry) => [entry.item.name, m2(entry.value)]));
    expect(report.totals).toEqual(stock.totals);
    for (const groups of [report.byCategory, report.byType]) {
      expect(groups.reduce((sum, group) => sum + group.positiveValue, 0n)).toBe(report.totals.positiveValue);
      expect(groups.reduce((sum, group) => sum + group.negativeValue, 0n)).toBe(report.totals.negativeValue);
      expect(groups.reduce((sum, group) => sum + group.noCostCount, 0)).toBe(report.totals.noCostCount);
    }
    expect(report.byCategory.map((group) => [group.name, group.count, m2(group.positiveValue), m2(group.negativeValue), group.noCostCount])).toEqual([
      ['Abarrotes', 3, '100.00', '-24.00', 1],
      ['Lácteos', 1, '10.00', '0.00', 0],
    ]);
    // «Hoy» explícito es la valorización actual.
    expect((await reports.valuation({ date: '2026-12-01' })).date).toBeNull();
  });

  it('CA-5: al cierre de un día pasado usa existencia y CPP del último movimiento hasta ese cierre; lo registrado después no lo cambia', async () => {
    const { at, kardex, reports, masa, queso, purchase } = await setup();
    at('2026-11-20');
    await purchase(masa.id, '2026-11-20', '10', '200.00');
    at('2026-11-25', '23:59');
    await purchase(masa.id, '2026-11-25', '5', '125.00');
    at('2026-11-26', '00:01');
    await purchase(queso.id, '2026-11-26', '1', '50.00');
    await kardex.createWaste({ occurredOn: '2026-11-26', reason: 'caducidad', lines: [{ itemId: masa.id, quantity: '6', unit: 'kg' }] }, ANA);
    at('2026-12-03');

    const before = await reports.valuation({ date: '2026-11-25' });
    expect(before.date).toBe('2026-11-25');
    // 15 kg a CPP (200 + 125) / 15 = 21.6667: 15 × 21.6667 = 325.0005 -> 325.00. El queso aún no existía.
    expect(before.entries.map((entry) => [entry.item.name, q3(entry.quantity), c4(entry.avgCost), m2(entry.value)])).toEqual([['Masa de maíz', '15.000', '21.6667', '325.00']]);
    expect(m2(before.totals.positiveValue)).toBe('325.00');

    await purchase(masa.id, '2026-12-03', '1', '99.00');
    expect(await reports.valuation({ date: '2026-11-25' })).toEqual(before);
  });
});

describe('compras y evolución de precios (REQ-F-053, RF-T5-4)', () => {
  it('CA-6: una compra con fecha del hecho en el rango y registrada después aparece; importe = Σ de sus líneas; proveedor y marca «Revertida»', async () => {
    const { at, kardex, suppliers, reports, masa, queso } = await setup();
    const sol = await suppliers.createSupplier({ name: 'Abarrotes Sol' }, ANA);
    at('2026-12-02');
    const late = await kardex.createPurchase(
      {
        occurredOn: '2026-11-28',
        supplierId: sol.id,
        reference: 'F-100',
        lines: [
          { itemId: masa.id, quantity: '3', unit: 'kg', amount: '10.01' },
          { itemId: queso.id, quantity: '1', unit: 'kg', amount: '20.00' },
        ],
      },
      ANA,
    );
    const reversed = await kardex.createPurchase({ occurredOn: '2026-11-29', lines: [{ itemId: masa.id, quantity: '1', unit: 'kg', amount: '5.00' }] }, ANA);
    await kardex.reverseDocument(reversed.document.id, { reason: 'Factura duplicada' }, ANA);
    at('2026-12-03');

    const november = await reports.purchases({ from: '2026-11-01', to: '2026-11-30' });
    expect(november.rows.map((row) => [row.document.id, row.supplierName, m2(row.amount), row.reversed])).toEqual([
      [late.document.id, 'Abarrotes Sol', '30.01', false],
      [reversed.document.id, null, '5.00', true],
    ]);
    // Registrada en diciembre, pero su fecha del hecho es de noviembre.
    expect((await reports.purchases()).rows).toEqual([]);
    expect((await reports.purchases({ from: '2026-11-01', to: '2026-11-30', supplierId: String(sol.id) })).rows.map((row) => row.document.id)).toEqual([late.document.id]);
    expect((await reports.purchases({ from: '2026-11-01', to: '2026-11-30', itemId: String(queso.id) })).rows.map((row) => row.document.id)).toEqual([late.document.id]);
  });

  it('CA-6: tres compras dan tres filas con su variación; la revertida aparece marcada y no cuenta para la variación', async () => {
    const { at, kardex, reports, queso, purchase } = await setup();
    at('2026-11-10');
    await purchase(queso.id, '2026-11-10', '1', '100.00');
    at('2026-11-20');
    await purchase(queso.id, '2026-11-20', '2', '220.00');
    at('2026-11-22');
    const wrong = await purchase(queso.id, '2026-11-22', '1', '500.00');
    await kardex.reverseDocument(wrong.document.id, { reason: 'Precio mal capturado' }, ANA);
    at('2026-11-25');
    await purchase(queso.id, '2026-11-25', '1', '99.00');
    at('2026-12-03');

    const history = await reports.priceHistory(queso.id, { from: '2026-11-15', to: '2026-11-30' });
    expect(history.entries.map((entry) => [entry.occurredOn, c4(entry.unitCost), entry.reversed, entry.variation && [c4(entry.variation.amount), m2(entry.variation.percent)]])).toEqual([
      // Frente a la del día 10 (fuera del rango): 110 − 100 = +10, +10 %.
      ['2026-11-20', '110.0000', false, ['10.0000', '10.00']],
      ['2026-11-22', '500.0000', true, null],
      // Frente a la vigente anterior (110), no a la revertida: −11, −10 %.
      ['2026-11-25', '99.0000', false, ['-11.0000', '-10.00']],
    ]);
  });
});

describe('marca «Insumo clave» (REQ-F-053, RF-T5-7)', () => {
  it('CA-9: activarla y quitarla queda en el historial con autor y antes/después; un padre y un Compuesto no la admiten; el filtro de Artículos la usa', async () => {
    const { at, inventory, abarrotes, masa } = await setup();
    at('2026-12-01');
    const marked = await inventory.updateItem(masa.id, { version: 1, name: masa.name, categoryId: abarrotes.id, baseUnit: 'kg', keyInput: true }, LUIS);
    expect(marked.keyInput).toBe(true);
    at('2026-12-02');
    await inventory.updateItem(masa.id, { version: marked.version, name: masa.name, categoryId: abarrotes.id, baseUnit: 'kg', keyInput: false }, ANA);
    const history = (await inventory.getItem(masa.id)).history.filter((entry) => entry.action === 'update' && entry.changes.some((change) => change.field === 'keyInput'));
    expect(history.map((entry) => [entry.actorName, entry.changes.find((change) => change.field === 'keyInput')])).toEqual([
      ['Ana Gerente', { field: 'keyInput', before: true, after: false }],
      ['Luis Admin', { field: 'keyInput', before: false, after: true }],
    ]);

    expect(await fieldsOf(inventory.createItem({ kind: 'parent', type: 'reventa', categoryId: abarrotes.id, name: 'Refrescos', keyInput: true }, ANA))).toHaveProperty('keyInput');
    expect(await fieldsOf(inventory.createItem({ type: 'compuesto', categoryId: abarrotes.id, name: 'Taco', baseUnit: 'pza', keyInput: true }, ANA))).toHaveProperty('keyInput');
    expect(await fieldsOf(inventory.createItem({ type: 'insumo', categoryId: abarrotes.id, name: 'Sal', baseUnit: 'kg', keyInput: 'sí' }, ANA))).toHaveProperty('keyInput');
    const sal = await inventory.createItem({ type: 'insumo', categoryId: abarrotes.id, name: 'Sal', baseUnit: 'kg', keyInput: true }, ANA);
    expect((await inventory.listItems({ keyInput: true })).items.map((item) => item.name)).toEqual([sal.name]);
    expect((await inventory.listItems()).page.total).toBe(3);
  });
});

describe('mermas (REQ-F-053, RF-T5-5)', () => {
  it('CA-7: por motivo y artículo; Σ por artículo = Σ por motivo = total; la revertida en el periodo deja 0 y la revertida después resta en su periodo', async () => {
    const { at, kardex, reports, masa, queso, purchase } = await setup();
    at('2026-11-02');
    await purchase(masa.id, '2026-11-02', '30', '600.00'); // 20.0000
    await purchase(queso.id, '2026-11-02', '3', '10.00'); // 3.3333
    at('2026-11-10');
    const waste = (itemId: number, reason: string, quantity: string, occurredOn = '2026-11-10') => kardex.createWaste({ occurredOn, reason, lines: [{ itemId, quantity, unit: 'kg' }] }, ANA);
    await waste(masa.id, 'caducidad', '1.5');
    await waste(queso.id, 'caducidad', '1');
    await waste(masa.id, 'derrame', '0.25');
    const undone = await waste(masa.id, 'dano', '2');
    await kardex.reverseDocument(undone.document.id, { reason: 'Capturé mal' }, ANA);
    const later = await waste(queso.id, 'dano', '1');
    at('2026-12-02');
    await kardex.reverseDocument(later.document.id, { reason: 'No era merma' }, ANA);
    at('2026-12-03');

    const november = await reports.waste({ from: '2026-11-01', to: '2026-11-30' });
    expect(november.rows.map((row) => [row.reason, row.item.name, q3(row.quantity), m2(row.value)])).toEqual([
      ['caducidad', 'Masa de maíz', '1.500', '30.00'],
      ['caducidad', 'Queso', '1.000', '3.33'],
      ['dano', 'Masa de maíz', '0.000', '0.00'],
      ['dano', 'Queso', '1.000', '3.33'],
      ['derrame', 'Masa de maíz', '0.250', '5.00'],
    ]);
    const total = november.total.value;
    expect(november.byReason.reduce((sum, group) => sum + group.value, 0n)).toBe(total);
    expect(november.byItem.reduce((sum, entry) => sum + entry.value, 0n)).toBe(total);
    expect(m2(total)).toBe('41.66');
    // La reversión posterior no cambia noviembre y resta en diciembre.
    const december = await reports.waste({ from: '2026-12-01', to: '2026-12-03' });
    expect(december.rows.map((row) => [row.reason, row.item.name, q3(row.quantity), m2(row.value)])).toEqual([['dano', 'Queso', '-1.000', '-3.33']]);
    expect((await reports.waste({ from: '2026-11-01', to: '2026-11-30', reason: 'derrame' })).rows.map((row) => row.reason)).toEqual(['derrame']);
    expect(await fieldsOf(reports.waste({ reason: 'robo' }))).toHaveProperty('reason');
  });
});

describe('consumo de insumos clave (REQ-F-053, RF-T5-6)', () => {
  it('CA-8 y CA-13: cada tipo en su columna, total = producción + merma + consumo interno (+ venta); sin devoluciones; solo insumos clave; cuadra con los movimientos', async () => {
    const { at, store, inventory, kardex, reports, abarrotes, masa, purchase } = await setup();
    const now = () => local('2026-11-10', '12:00');
    const recipes = createRecipeRepository({ store, now });
    const counts = createCountRepository({ store, kardex, now });
    at('2026-11-02');
    const tomate = await inventory.createItem({ type: 'insumo', categoryId: abarrotes.id, name: 'Tomate', baseUnit: 'kg', keyInput: true }, ANA);
    await inventory.createItem({ type: 'insumo', categoryId: abarrotes.id, name: 'Gas', baseUnit: 'kg', inventoriable: false, referenceCost: '10', keyInput: true }, ANA);
    const salsa = await inventory.createItem({ type: 'intermedio', categoryId: abarrotes.id, name: 'Salsa', baseUnit: 'kg', keyInput: true }, ANA);
    const saved = await recipes.saveVersion(salsa.id, { baseVersionId: null, yieldQuantity: '1', lines: [{ ingredientId: tomate.id, quantity: '1.5', unit: 'kg', wastePercent: '0' }] }, ANA);
    const bought = await purchase(tomate.id, '2026-11-02', '20', '400.00'); // 20.0000
    await purchase(masa.id, '2026-11-02', '5', '100.00'); // no es clave
    at('2026-11-10');
    const lot = await kardex.createProduction({ itemId: salsa.id, recipeVersionId: saved.version.id, batches: '2', actualQuantity: '2', occurredOn: '2026-11-10' }, ANA);
    await kardex.createWaste({ occurredOn: '2026-11-10', reason: 'caducidad', lines: [{ itemId: tomate.id, quantity: '1', unit: 'kg' }] }, ANA);
    const meal = await kardex.createInternalUse({ occurredOn: '2026-11-10', reason: 'comida_personal', lines: [{ itemId: tomate.id, quantity: '0.5', unit: 'kg' }] }, ANA);
    const line = store.state.movements.find((movement) => movement.documentId === bought.document.id);
    await kardex.createSupplierReturn(bought.document.id, { occurredOn: '2026-11-10', lines: [{ sourceMovementId: line?.id, quantity: '2' }] }, ANA);
    // DEF-002: una merma, un consumo interno y un lote revertidos en el mismo periodo quedan netos en 0; la reversión
    // de la entrada del Intermedio no cuenta como producción, igual que su entrada.
    const wrongWaste = await kardex.createWaste({ occurredOn: '2026-11-10', reason: 'dano', lines: [{ itemId: tomate.id, quantity: '0.4', unit: 'kg' }] }, ANA);
    await kardex.reverseDocument(wrongWaste.document.id, { reason: 'No se perdió' }, ANA);
    const wrongMeal = await kardex.createInternalUse({ occurredOn: '2026-11-10', reason: 'prueba', lines: [{ itemId: tomate.id, quantity: '0.3', unit: 'kg' }] }, ANA);
    await kardex.reverseDocument(wrongMeal.document.id, { reason: 'No se usó' }, ANA);
    const wrongLot = await kardex.createProduction({ itemId: salsa.id, recipeVersionId: saved.version.id, batches: '1', actualQuantity: '1', occurredOn: '2026-11-10' }, ANA);
    await kardex.reverseDocument(wrongLot.document.id, { reason: 'Lote duplicado' }, ANA);
    const count = await counts.open({}, ANA);
    // Teórico: 20 − 3 − 1 − 0.5 − 2 = 13.5 (lo revertido se compensa); se cuentan 13.
    await counts.capture(count.id, { lines: [{ itemId: tomate.id, quantity: '13', unit: 'kg' }] }, ANA);
    await counts.apply(count.id, { lines: [{ itemId: tomate.id, reason: 'error_captura' }] }, ANA);
    at('2026-12-03');

    const november = { from: '2026-11-01', to: '2026-11-30' };
    const view = (amount: { quantity: bigint; value: bigint }) => [q3(amount.quantity), m2(amount.value)];
    const rowsOf = (report: Awaited<ReturnType<typeof reports.consumption>>) =>
      report.rows.map((row) => [row.item.name, view(row.production), view(row.waste), view(row.internalUse), view(row.differences), view(row.sale), view(row.total), row.nonInventoriable]);
    const expectedNovember = [
      ['Gas', ['0.000', '0.00'], ['0.000', '0.00'], ['0.000', '0.00'], ['0.000', '0.00'], ['0.000', '0.00'], ['0.000', '0.00'], true],
      ['Salsa', ['0.000', '0.00'], ['0.000', '0.00'], ['0.000', '0.00'], ['0.000', '0.00'], ['0.000', '0.00'], ['0.000', '0.00'], false],
      ['Tomate', ['3.000', '60.00'], ['1.000', '20.00'], ['0.500', '10.00'], ['-0.500', '-10.00'], ['0.000', '0.00'], ['4.500', '90.00'], false],
    ];
    const report = await reports.consumption(november);
    expect(rowsOf(report)).toEqual(expectedNovember);
    expect(report.rows.some((row) => row.item.id === masa.id)).toBe(false);
    expect(m2(report.totals.total.value)).toBe('90.00');

    // CA-13: Σ de mermas y consumo = Σ de los movimientos de esos tipos (con sus reversiones) con la fecha del hecho en el rango.
    const exact = (type: string) => {
      let sum = 0n;
      for (const movement of store.state.movements.filter((entry) => entry.itemId === tomate.id && entry.quantity !== 0n)) {
        const document = store.state.documents.find((entry) => entry.id === movement.documentId);
        if (!document || document.occurredOn < november.from || document.occurredOn > november.to) continue;
        const origin = document.type === 'reversion' ? store.state.documents.find((entry) => entry.id === document.reversesDocumentId) : document;
        if (origin?.type !== type) continue;
        sum += movement.quantity < 0n ? (movement.lineTotal ?? 0n) : -(movement.lineTotal ?? 0n);
      }
      return sum / 100n;
    };
    const tomateRow = report.rows.find((row) => row.item.id === tomate.id);
    expect([tomateRow?.waste.value, tomateRow?.internalUse.value, tomateRow?.production.value]).toEqual([exact('merma'), exact('consumo_interno'), exact('produccion')]);
    // La merma de Consumo = Mermas de los insumos clave.
    const wasteReport = await reports.waste(november);
    expect(wasteReport.byItem.filter((entry) => entry.item.keyInput).reduce((sum, entry) => sum + entry.value, 0n)).toBe(report.totals.waste.value);
    // Con fecha del hecho = fecha de registro, = Σ del Kardex filtrable: las mermas menos las reversiones de mermas.
    const kardexLines = (await reports.kardex({ ...november, itemId: String(tomate.id) })).lines;
    const reversalsOf = (type: string) => new Set(store.state.documents.filter((document) => document.type === 'reversion' && store.state.documents.find((entry) => entry.id === document.reversesDocumentId)?.type === type).map((document) => document.id));
    const kardexNet = (type: string) => {
      const reversals = reversalsOf(type);
      return kardexLines.reduce((sum, row) => sum + (row.type === type ? (row.lineTotal ?? 0n) : reversals.has(row.documentId) ? -(row.lineTotal ?? 0n) : 0n), 0n) / 100n;
    };
    expect([wasteReport.total.value, tomateRow?.internalUse.value]).toEqual([kardexNet('merma'), kardexNet('consumo_interno')]);

    // Una reversión en un periodo posterior no cambia el original y resta en el suyo, en su columna.
    at('2026-12-02');
    await kardex.reverseDocument(meal.document.id, { reason: 'Capturado de más' }, ANA);
    await kardex.reverseDocument(lot.document.id, { reason: 'No se hizo' }, ANA);
    at('2026-12-03');
    expect(rowsOf(await reports.consumption(november))).toEqual(expectedNovember);
    const december = await reports.consumption({ from: '2026-12-01', to: '2026-12-03' });
    expect(december.rows.find((row) => row.item.id === tomate.id)).toMatchObject({ production: { quantity: -3000n, value: -6000n }, internalUse: { quantity: -500n, value: -1000n }, total: { value: -7000n } });
    expect(view(december.rows.find((row) => row.item.id === salsa.id)?.production ?? { quantity: 1n, value: 1n })).toEqual(['0.000', '0.00']);
  });
});

describe('escandallos (REQ-F-053, RF-T5-8 y RN-T5-6)', () => {
  /** Taco (Compuesto): 0.1 kg de masa a CPP y 0.05 kg de gas (no inventariable, referencia), rinde 1 pza. */
  async function costSetup() {
    const { at, clock, store, inventory, reports, abarrotes } = await setup();
    const recipes = createRecipeRepository({ store, now: () => clock.now });
    const kardex = createKardexRepository({ store, timeZone: TZ, now: () => clock.now });
    at('2026-11-02');
    const harina = await inventory.createItem({ type: 'insumo', categoryId: abarrotes.id, name: 'Harina', baseUnit: 'kg' }, ANA);
    const gas = await inventory.createItem({ type: 'insumo', categoryId: abarrotes.id, name: 'Gas', baseUnit: 'kg', inventoriable: false, referenceCost: '10' }, ANA);
    const salsa = await inventory.createItem({ type: 'intermedio', categoryId: abarrotes.id, name: 'Salsa', baseUnit: 'kg' }, ANA);
    const taco = await inventory.createItem({ type: 'compuesto', categoryId: abarrotes.id, name: 'Taco', baseUnit: 'pza' }, ANA);
    const quesadilla = await inventory.createItem({ type: 'compuesto', categoryId: abarrotes.id, name: 'Quesadilla', baseUnit: 'pza' }, ANA);
    await kardex.createPurchase({ occurredOn: '2026-11-02', lines: [{ itemId: harina.id, quantity: '10', unit: 'kg', amount: '200.00' }] }, ANA); // CPP 20
    at('2026-11-03');
    const line = (ingredientId: number, quantity: string) => ({ ingredientId, quantity, unit: 'kg', wastePercent: '0' });
    const v1 = await recipes.saveVersion(taco.id, { baseVersionId: null, yieldQuantity: '1', lines: [line(harina.id, '0.1'), line(gas.id, '0.05')] }, ANA);
    await recipes.saveVersion(quesadilla.id, { baseVersionId: null, yieldQuantity: '1', lines: [line(salsa.id, '0.2')] }, ANA);
    // Después del 10/11: el CPP sube a 30, el gas pasa a 20 y el Taco lleva 0.2 kg; la Torta nace el 20/11.
    at('2026-11-20');
    await kardex.createPurchase({ occurredOn: '2026-11-20', lines: [{ itemId: harina.id, quantity: '10', unit: 'kg', amount: '400.00' }] }, ANA);
    await inventory.updateItem(gas.id, { version: gas.version, name: gas.name, categoryId: abarrotes.id, baseUnit: 'kg', referenceCost: '20' }, LUIS);
    const v2 = await recipes.saveVersion(taco.id, { baseVersionId: v1.version.id, yieldQuantity: '1', lines: [line(harina.id, '0.2'), line(gas.id, '0.05')] }, ANA);
    const torta = await inventory.createItem({ type: 'compuesto', categoryId: abarrotes.id, name: 'Torta', baseUnit: 'pza' }, ANA);
    await recipes.saveVersion(torta.id, { baseVersionId: null, yieldQuantity: '1', lines: [line(harina.id, '0.3')] }, ANA);
    at('2026-12-03');
    return { reports, recipes, harina, gas, salsa, taco, quesadilla, torta, v1, v2 };
  }

  it('CA-10: el escandallo de hoy coincide con la pantalla de la receta, con 4 decimales', async () => {
    const { reports, recipes, taco, torta, v2 } = await costSetup();
    const today = await reports.costSheets();
    expect(today.date).toBeNull();
    expect(today.entries.map((entry) => entry.item.name)).toEqual(['Quesadilla', 'Taco', 'Torta']);
    for (const entry of today.entries) {
      const screen = (await recipes.getRecipe(entry.item.id)).current?.cost;
      expect([c4(entry.cost.total), c4(entry.cost.unitCost)], entry.item.name).toEqual([c4(screen?.total ?? null), c4(screen?.unitCost ?? null)]);
    }
    const detail = await reports.costSheet(taco.id);
    expect([detail.current?.version.id, c4(detail.current?.cost.unitCost ?? null)]).toEqual([v2.version.id, '7.0000']); // 0.2 × 30 + 0.05 × 20
    expect((await reports.costSheets({ date: '2026-12-03' })).date).toBeNull();
    expect((await reports.costSheet(torta.id)).current?.cost.unitCost).toBe(90000n);
  });

  it('CA-11: a una fecha usa la versión, el CPP y el costo de referencia de entonces; sin costo, los ingredientes que lo impiden; sin receta, no aparece', async () => {
    const { reports, harina, gas, salsa, taco, quesadilla, torta, v1 } = await costSetup();
    const past = await reports.costSheets({ date: '2026-11-10' });
    expect(past.date).toBe('2026-11-10');
    expect(past.entries.map((entry) => [entry.item.name, entry.version.number, c4(entry.cost.total), c4(entry.cost.unitCost), entry.cost.missing.map((missing) => missing.name)])).toEqual([
      ['Quesadilla', 1, null, null, ['Salsa']],
      ['Taco', 1, '2.5000', '2.5000', []],
    ]);
    const detail = await reports.costSheet(taco.id, { date: '2026-11-10' });
    expect(detail.current?.version.id).toBe(v1.version.id);
    expect(detail.current?.cost.lines.map((line) => [line.ingredientId, q3(line.grossBaseQuantity), c4(line.unitCost), line.source, c4(line.cost)])).toEqual([
      [harina.id, '0.100', '20.0000', 'cpp', '2.0000'],
      [gas.id, '0.050', '10.0000', 'referencia', '0.5000'],
    ]);
    expect(detail.ingredients.map((item) => item.name).sort()).toEqual(['Gas', 'Harina']);
    expect((await reports.costSheet(torta.id, { date: '2026-11-10' })).current).toBeNull();
    expect((await reports.costSheet(quesadilla.id, { date: '2026-11-10' })).current?.cost.missing.map((missing) => missing.itemId)).toEqual([salsa.id]);
    // Antes de la primera receta no hay escandallos.
    expect((await reports.costSheets({ date: '2026-11-02' })).entries).toEqual([]);
    expect((await reports.costSheets({ date: '2026-11-10', type: 'intermedio' })).entries).toEqual([]);
    expect(await fieldsOf(reports.costSheets({ date: '2099-01-01', type: 'insumo', page: '0' }))).toEqual({ date: 'La fecha no puede ser futura.', type: 'Elige un tipo de la lista.', page: expect.any(String) as unknown });
    await expect(reports.costSheet(harina.id)).rejects.toBeInstanceOf(ItemNotFoundError);
  });
});
