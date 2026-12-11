import { describe, expect, it } from 'vitest';

import { createMemoryProductStore, type Product } from '@restaurante/core/catalog';
import { createInventoryRepository, createKardexRepository, createMemoryInventoryStore, createRecipeRepository, formatDecimal } from '@restaurante/core/inventory';
import {
  CashSessionClosedError,
  DinerChargedError,
  SaleKeyReusedError,
  TabChangedError,
  TabForbiddenError,
  TabHasChargedDinersError,
  TabKeyReusedError,
  TabValidationError,
  TableInactiveError,
  TableOccupiedError,
  createCashRepository,
  createMemorySalesStore,
  createSaleLinkRepository,
  createSaleRepository,
  createTabRepository,
  createTableRepository,
  pieceKey,
  unitKeyOf,
  type DiningTable,
  type Tab,
} from '@restaurante/core/sales';

/**
 * Cuentas abiertas y cobro por comensal (REQ-F-058) sobre los stores en memoria: apertura idempotente, precio
 * congelado, mover y quitar líneas, topes, versiones, cobro con cierre automático y descuento por receta solo al
 * cobrar, mover y juntar mesas, cancelación y anulación. La concurrencia real (dos aperturas, cobro contra
 * movimiento y contra el Z, folio sin huecos) se prueba contra MySQL en
 * `landing-pages/tests/integration/prisma-tabs.test.ts`. Datos ficticios.
 */

const TZ = 'America/Mexico_City';
const ANA = { id: 7, name: 'Ana Gerente' };
const CAJA = { id: 9, name: 'Carlos Cajero' };
const q3 = (value: bigint) => formatDecimal(value, 3);

function product(id: number, overrides: Partial<Product> & Pick<Product, 'business' | 'category' | 'name'>): Product {
  return {
    id,
    slug: `producto-${id}`,
    detailsType: null,
    description: null,
    label: null,
    priceCents: null,
    priceUnit: null,
    image: null,
    tone: null,
    orderPriceCents: null,
    orderQuantity: null,
    icon: null,
    detailsLabel: null,
    portion: null,
    portionExtra: null,
    chips: [],
    variants: [],
    available: true,
    position: id,
    version: 1,
    createdAt: new Date(0),
    updatedAt: new Date(0),
    deleted: false,
    deletedAt: null,
    ...overrides,
  };
}

async function setup({ cashRequired = false } = {}) {
  const clock = { now: new Date('2026-12-09T13:00:00-06:00') };
  const now = () => clock.now;
  const store = createMemoryInventoryStore();
  const productStore = createMemoryProductStore();
  const inventory = createInventoryRepository({ store, now });
  const kardex = createKardexRepository({ store, timeZone: TZ, now });
  const recipes = createRecipeRepository({ store, now });
  const salesStore = createMemorySalesStore({ inventory: store, products: productStore });
  const tables = createTableRepository({ store: salesStore, now });
  const tabs = createTabRepository({ store: salesStore, timeZone: TZ, now, cashRequired });
  const sales = createSaleRepository({ store: salesStore, timeZone: TZ, now, cashRequired });
  const cash = createCashRepository({ store: salesStore, timeZone: TZ, now });
  const links = createSaleLinkRepository({ store: salesStore, now });

  const molote = product(1, { business: 'molotes', category: 'platillo', name: 'Molote de queso', priceCents: 2000 });
  const agua = product(2, { business: 'molotes', category: 'bebida', name: 'Agua de horchata', priceCents: 2500 });
  const taco = product(3, { business: 'birria', category: 'platillo', name: 'Taco de birria', priceCents: 3500 });
  productStore.state.products.push(molote, agua, taco);
  const insumos = await inventory.createCategory({ name: 'Insumos' }, ANA);
  const masa = await inventory.createItem({ type: 'insumo', categoryId: insumos.id, name: 'Masa', baseUnit: 'g' }, ANA);
  const queso = await inventory.createItem({ type: 'insumo', categoryId: insumos.id, name: 'Queso', baseUnit: 'g' }, ANA);
  const moloteItem = await inventory.createItem({ type: 'compuesto', categoryId: insumos.id, name: 'Molote de queso', baseUnit: 'pza' }, ANA);
  const line = (ingredientId: number, quantity: string) => ({ ingredientId, quantity, unit: 'g', wastePercent: '0' });
  await recipes.saveVersion(moloteItem.id, { baseVersionId: null, yieldQuantity: '1', lines: [line(masa.id, '90'), line(queso.id, '40')] }, ANA);
  await kardex.createPurchase({ occurredOn: '2026-12-09', lines: [{ itemId: masa.id, quantity: '10000', unit: 'g', amount: '200.00' }] }, ANA);
  await kardex.createPurchase({ occurredOn: '2026-12-09', lines: [{ itemId: queso.id, quantity: '5000', unit: 'g', amount: '1000.00' }] }, ANA);
  await links.setLink(pieceKey(molote.id), { itemId: moloteItem.id, quantity: '1' }, ANA);

  const mesas: DiningTable[] = [];
  for (const name of ['Mesa 1', 'Mesa 2', 'Mesa 3', 'Mesa 4', 'Mesa 5', 'Mesa 6']) mesas.push(await tables.create({ name }, ANA));
  let request = 0;
  const requestId = () => `solicitud-cuenta-${String(++request).padStart(4, '0')}`;
  const open = (tableIndex = 0, actor = CAJA) => tabs.open({ tableId: mesas[tableIndex]?.id }, actor, { requestId: requestId() }).then((result) => result.tab);
  const diner = (tab: Tab, position: number) => {
    const found = tab.diners.find((entry) => entry.position === position);
    if (!found) throw new Error(`Sin comensal ${position}`);
    return found;
  };
  /** Agrega líneas al comensal en la posición dada, con la versión vigente. */
  const add = (tab: Tab, position: number, lines: { unitKey: string; quantity: number }[], actor = CAJA) => tabs.addLines(tab.id, diner(tab, position).id, { dinerVersion: diner(tab, position).version, lines }, actor);
  const charge = (tab: Tab, position: number, payments: { method: string; amountCents: number }[], extra: { tip?: { amountCents: number; method: string }; requestId?: string } = {}) =>
    tabs.charge(tab.id, diner(tab, position).id, { dinerVersion: diner(tab, position).version, payments, ...(extra.tip ? { tip: extra.tip } : {}) }, CAJA, { requestId: extra.requestId ?? requestId() });
  const ventaDocuments = () => store.state.documents.filter((document) => document.type === 'venta');
  return { clock, store, productStore, salesStore, tables, tabs, sales, cash, mesas, molote, agua, taco, masa, queso, requestId, open, diner, add, charge, ventaDocuments };
}

const errorOf = (promise: Promise<unknown>): Promise<unknown> =>
  promise.then(
    () => null,
    (err: unknown) => err,
  );

describe('apertura de cuentas (REQ-F-058, RF-58-3)', () => {
  it('CA-58-3: un doble envío abre una sola cuenta; otra apertura en la mesa ocupada o en una inactiva se rechaza', async () => {
    const { tabs, tables, mesas, requestId } = await setup();
    const key = requestId();
    const first = await tabs.open({ tableId: mesas[0]?.id }, CAJA, { requestId: key });
    const again = await tabs.open({ tableId: mesas[0]?.id }, CAJA, { requestId: key });
    expect([first.replayed, again.replayed, again.tab.id]).toEqual([false, true, first.tab.id]);
    // Martes: propone Molotes (DT-11); nace con el Comensal 1 y ocupa su mesa.
    expect([first.tab.business, first.tab.businessDate, first.tab.diners.map((entry) => entry.position), first.tab.tables.map((entry) => entry.name)]).toEqual(['molotes', '2026-12-09', [1], ['Mesa 1']]);
    expect((await tables.get(mesas[0]?.id ?? 0)).openTabId).toBe(first.tab.id);

    await expect(tabs.open({ tableId: mesas[0]?.id }, ANA, { requestId: requestId() })).rejects.toBeInstanceOf(TableOccupiedError);
    await expect(tabs.open({ tableId: mesas[1]?.id }, CAJA, { requestId: key })).rejects.toBeInstanceOf(TabKeyReusedError);
    const off = await tables.update(mesas[2]?.id ?? 0, { active: false, version: 1 }, ANA);
    await expect(tabs.open({ tableId: off.id }, CAJA, { requestId: requestId() })).rejects.toBeInstanceOf(TableInactiveError);
  });

  it('RF-58-3: el negocio se cambia mientras la cuenta no tiene productos', async () => {
    const { tabs, open, add, molote, taco } = await setup();
    const tab = await open();
    const birria = await tabs.setBusiness(tab.id, { business: 'birria', version: tab.version }, CAJA);
    const withTaco = await add(birria, 1, [{ unitKey: unitKeyOf(taco.id), quantity: 1 }]);
    const back = await errorOf(tabs.setBusiness(tab.id, { business: 'molotes', version: withTaco.version }, CAJA));
    expect((back as TabValidationError).fields.business).toMatch(/solo se cambia mientras la cuenta no tiene productos/);
    // Una unidad de otro negocio no se agrega a la cuenta.
    await expect(add(withTaco, 1, [{ unitKey: pieceKey(molote.id), quantity: 1 }])).rejects.toMatchObject({ fields: { 'lines.0.unit': expect.any(String) } });
  });
});

describe('cobro por comensal (REQ-F-058, RF-58-8)', () => {
  it('CA-58-4 y CA-58-5: cada comensal es una venta con folio nuevo y descuento solo de sus líneas; la cuenta se cierra sola', async () => {
    const { tabs, tables, mesas, open, diner, add, charge, molote, agua, masa, queso, store, ventaDocuments } = await setup();
    let tab = await open();
    tab = await tabs.addDiner(tab.id, { version: tab.version }, CAJA);
    tab = await tabs.addDiner(tab.id, { name: 'Luz', version: tab.version }, CAJA);
    tab = await add(tab, 1, [{ unitKey: pieceKey(molote.id), quantity: 6 }]);
    tab = await add(tab, 2, [
      { unitKey: pieceKey(molote.id), quantity: 2 },
      { unitKey: unitKeyOf(agua.id), quantity: 2 },
    ]);
    // Agregar, mover o quitar líneas no toca el Kardex (RN-58-4).
    const moved = tab.lines.find((entry) => entry.dinerId === diner(tab, 2).id && entry.unitKey === unitKeyOf(agua.id));
    tab = await tabs.moveLine(tab.id, moved?.id ?? 0, { toDinerId: diner(tab, 3).id, dinerVersion: diner(tab, 2).version, toDinerVersion: diner(tab, 3).version }, CAJA);
    tab = await tabs.moveLine(tab.id, moved?.id ?? 0, { toDinerId: diner(tab, 2).id, dinerVersion: diner(tab, 3).version, toDinerVersion: diner(tab, 2).version }, CAJA);
    expect(ventaDocuments()).toHaveLength(0);
    expect((await tabs.chargePreview(tab.id, diner(tab, 2).id)).tipSuggestions.map((tip) => tip.amountCents)).toEqual([900, 1350, 1800]);

    const first = await charge(tab, 1, [{ method: 'efectivo', amountCents: 12_000 }]);
    expect([first.sale.folio, first.sale.totalCents, first.tabClosed, first.sale.tab]).toEqual([1, 12_000, false, { tabId: tab.id, dinerId: diner(tab, 1).id, tableIds: [mesas[0]?.id] }]);
    const movements = store.state.movements.filter((movement) => movement.documentId === first.sale.documentId);
    expect(movements.map((movement) => [movement.itemId, q3(movement.quantity)])).toEqual([
      [masa.id, '-540.000'],
      [queso.id, '-240.000'],
    ]);
    expect(ventaDocuments()[0]?.reference).toBe('V-1');

    tab = await tabs.get(tab.id);
    const second = await charge(tab, 2, [{ method: 'efectivo', amountCents: 9_900 }], { tip: { amountCents: 900, method: 'efectivo' } });
    expect([second.sale.folio, second.sale.totalCents, second.sale.tipCents, second.tabClosed]).toEqual([2, 9_000, 900, true]);
    expect(second.sale.lines.map((entry) => [entry.productName, entry.quantity, entry.amountCents])).toEqual([
      ['Molote de queso', 2, 4_000],
      ['Agua de horchata', 2, 5_000],
    ]);
    const closed = await tabs.get(tab.id);
    // El Comensal 3, sin líneas, no impide el cierre; la mesa queda libre.
    expect([closed.status, closed.diners.map((entry) => entry.status), (await tables.get(mesas[0]?.id ?? 0)).openTabId]).toEqual(['cerrada', ['cobrado', 'cobrado', 'pendiente'], null]);
    expect((await tabs.history(tab.id)).map((event) => event.action).slice(-3)).toEqual(['cobro', 'cobro', 'cerrada']);
    await expect(open()).resolves.toMatchObject({ status: 'abierta' });
  });

  it('CA-58-6: el cobro usa el precio de cuando se agregó, aunque el producto cambie de precio, se quede sin él o no esté disponible', async () => {
    const { productStore, open, add, charge, molote, agua } = await setup();
    let tab = await open();
    tab = await add(tab, 1, [
      { unitKey: pieceKey(molote.id), quantity: 1 },
      { unitKey: unitKeyOf(agua.id), quantity: 1 },
    ]);
    Object.assign(productStore.state.products.find((entry) => entry.id === molote.id) ?? {}, { priceCents: 3000, available: false });
    Object.assign(productStore.state.products.find((entry) => entry.id === agua.id) ?? {}, { priceCents: null });
    const result = await charge(tab, 1, [{ method: 'tarjeta', amountCents: 4_500 }]);
    expect([result.sale.totalCents, result.sale.lines.map((entry) => entry.unitPriceCents)]).toEqual([4_500, [2_000, 2_500]]);
  });

  it('CA-58-8 y DT-58-4: con una versión vieja no se escribe nada; un doble envío de líneas no las duplica', async () => {
    const { tabs, open, diner, add, charge, molote } = await setup();
    let tab = await open();
    tab = await tabs.addDiner(tab.id, { version: tab.version }, CAJA);
    const stale = tab;
    tab = await add(tab, 1, [{ unitKey: pieceKey(molote.id), quantity: 2 }]);
    await expect(add(stale, 1, [{ unitKey: pieceKey(molote.id), quantity: 2 }])).rejects.toBeInstanceOf(TabChangedError);
    expect((await tabs.get(tab.id)).lines).toHaveLength(1);
    // Alguien mueve la línea al Comensal 2 mientras otro cobra al Comensal 1 con la versión que vio: 409.
    const seen = tab;
    tab = await tabs.moveLine(tab.id, tab.lines[0]?.id ?? 0, { toDinerId: diner(tab, 2).id, dinerVersion: diner(tab, 1).version, toDinerVersion: diner(tab, 2).version }, CAJA);
    await expect(charge(seen, 1, [{ method: 'efectivo', amountCents: 4_000 }])).rejects.toBeInstanceOf(TabChangedError);
    // La línea se cobra una sola vez, con el comensal que la tiene ahora.
    const { sale } = await charge(tab, 2, [{ method: 'efectivo', amountCents: 4_000 }]);
    const after = await tabs.get(tab.id);
    expect([sale.tab?.dinerId, sale.totalCents, after.status]).toEqual([diner(tab, 2).id, 4_000, 'cerrada']);
  });

  it('CA-58-9: quitar exige motivo y deja la línea «Quitada»; un comensal cobrado queda bloqueado; topes de 30 líneas y 20 comensales', async () => {
    const { tabs, open, diner, add, charge, molote, agua } = await setup();
    let tab = await open();
    tab = await tabs.addDiner(tab.id, { version: tab.version }, CAJA);
    tab = await add(tab, 1, [
      { unitKey: pieceKey(molote.id), quantity: 1 },
      { unitKey: unitKeyOf(agua.id), quantity: 1 },
    ]);
    tab = await add(tab, 2, [{ unitKey: unitKeyOf(agua.id), quantity: 1 }]);
    const [moloteLine, aguaLine] = tab.lines;
    const noReason = await errorOf(tabs.removeLine(tab.id, aguaLine?.id ?? 0, { dinerVersion: diner(tab, 1).version }, CAJA));
    expect((noReason as TabValidationError).fields).toEqual({ reason: 'Escribe por qué se quita la línea.' });
    tab = await tabs.removeLine(tab.id, aguaLine?.id ?? 0, { reason: 'El cliente cambió de opinión', dinerVersion: diner(tab, 1).version }, CAJA);
    const removed = tab.lines.find((entry) => entry.id === aguaLine?.id);
    expect([removed?.status, removed?.removedByName, removed?.removeReason]).toEqual(['quitada', CAJA.name, 'El cliente cambió de opinión']);
    expect((await tabs.chargePreview(tab.id, diner(tab, 1).id)).totalCents).toBe(2_000);

    await charge(tab, 1, [{ method: 'efectivo', amountCents: 2_000 }]);
    tab = await tabs.get(tab.id);
    await expect(tabs.removeLine(tab.id, moloteLine?.id ?? 0, { reason: 'Error', dinerVersion: diner(tab, 1).version }, CAJA)).rejects.toBeInstanceOf(DinerChargedError);
    await expect(
      tabs.moveLine(tab.id, tab.lines.find((entry) => entry.dinerId === diner(tab, 2).id)?.id ?? 0, { toDinerId: diner(tab, 1).id, dinerVersion: diner(tab, 2).version, toDinerVersion: diner(tab, 1).version }, CAJA),
    ).rejects.toBeInstanceOf(DinerChargedError);

    const full = await add(tab, 2, Array.from({ length: 29 }, () => ({ unitKey: unitKeyOf(agua.id), quantity: 1 })));
    const over = await errorOf(add(full, 2, [{ unitKey: unitKeyOf(agua.id), quantity: 1 }]));
    expect((over as TabValidationError).fields.lines).toMatch(/como máximo 30 líneas/);

    let crowded = await open(1);
    for (let index = 2; index <= 20; index += 1) crowded = await tabs.addDiner(crowded.id, { version: crowded.version }, CAJA);
    const tooMany = await errorOf(tabs.addDiner(crowded.id, { version: crowded.version }, CAJA));
    expect((tooMany as TabValidationError).fields.diners).toMatch(/como máximo 20 comensales/);
  });

  it('DT-58-6: si se quitan las líneas del último comensal pendiente tras cobrar a otro, la cuenta se cierra', async () => {
    const { tabs, tables, mesas, open, diner, add, charge, agua } = await setup();
    let tab = await open();
    tab = await tabs.addDiner(tab.id, { version: tab.version }, CAJA);
    tab = await add(tab, 1, [{ unitKey: unitKeyOf(agua.id), quantity: 1 }]);
    tab = await add(tab, 2, [{ unitKey: unitKeyOf(agua.id), quantity: 1 }]);
    await charge(tab, 1, [{ method: 'efectivo', amountCents: 2_500 }]);
    tab = await tabs.get(tab.id);
    const pending = tab.lines.find((entry) => entry.dinerId === diner(tab, 2).id);
    tab = await tabs.removeLine(tab.id, pending?.id ?? 0, { reason: 'Se fue sin pedir', dinerVersion: diner(tab, 2).version }, CAJA);
    expect([tab.status, (await tables.get(mesas[0]?.id ?? 0)).openTabId]).toEqual(['cerrada', null]);
  });

  it('CA-58-7 y PC-58-5: con la caja cerrada se abre la cuenta y se agregan productos, pero el cobro se rechaza; el cobro es idempotente', async () => {
    const { cash, open, add, charge, requestId, agua } = await setup({ cashRequired: true });
    let tab = await open();
    tab = await add(tab, 1, [{ unitKey: unitKeyOf(agua.id), quantity: 1 }]);
    await expect(charge(tab, 1, [{ method: 'efectivo', amountCents: 2_500 }])).rejects.toBeInstanceOf(CashSessionClosedError);
    const { session } = await cash.open({ count: { pieces: {} } }, CAJA, { requestId: requestId() });
    const key = requestId();
    const sold = await charge(tab, 1, [{ method: 'efectivo', amountCents: 2_500 }], { requestId: key });
    const replay = await charge(tab, 1, [{ method: 'efectivo', amountCents: 2_500 }], { requestId: key });
    expect([replay.replayed, replay.sale.id, replay.tabClosed]).toEqual([true, sold.sale.id, true]);
    await expect(charge(tab, 1, [{ method: 'tarjeta', amountCents: 2_500 }], { requestId: key })).rejects.toBeInstanceOf(SaleKeyReusedError);
    // Sin captura diferida: la venta es de ahora y cae en la sesión abierta.
    expect([sold.sale.soldAt.getTime() === sold.sale.recordedAt.getTime(), sold.sale.lateNote, sold.sale.cashSessionId, sold.sale.cashAssignment]).toEqual([true, null, session.id, 'sesion']);
  });

  it('CA-58-14: anular la venta de un comensal no reabre la cuenta', async () => {
    const { tabs, sales, open, add, charge, agua } = await setup();
    let tab = await open();
    tab = await add(tab, 1, [{ unitKey: unitKeyOf(agua.id), quantity: 1 }]);
    const { sale } = await charge(tab, 1, [{ method: 'efectivo', amountCents: 2_500 }]);
    const cancelled = await sales.cancel(sale.id, { reason: 'Cobro equivocado' }, ANA);
    const after = await tabs.get(tab.id);
    expect([cancelled.status, cancelled.tab?.tabId, after.status, after.diners[0]?.status, after.diners[0]?.saleId]).toEqual(['anulada', tab.id, 'cerrada', 'cobrado', sale.id]);
  });
});

describe('mesas y cancelación de la cuenta (REQ-F-058, RF-58-6 y RF-58-7)', () => {
  it('CA-58-11: mover la cuenta, juntar mesas, rechazar una mesa ocupada y no quitar la única mesa', async () => {
    const { tabs, tables, mesas, open } = await setup();
    const [m2, m5, m6, m3] = [mesas[1]?.id ?? 0, mesas[4]?.id ?? 0, mesas[5]?.id ?? 0, mesas[2]?.id ?? 0];
    let tab = await open(1);
    tab = await tabs.changeTables(tab.id, { action: 'mover', tableId: m5, version: tab.version }, CAJA);
    expect([(await tables.get(m2)).openTabId, (await tables.get(m5)).openTabId]).toEqual([null, tab.id]);
    tab = await tabs.changeTables(tab.id, { action: 'agregar', tableId: m6, version: tab.version }, CAJA);
    expect(tab.tables.filter((entry) => entry.releasedAt === null).map((entry) => entry.name)).toEqual(['Mesa 5', 'Mesa 6']);

    await open(2);
    await expect(tabs.changeTables(tab.id, { action: 'mover', tableId: m3, version: tab.version }, CAJA)).rejects.toBeInstanceOf(TableOccupiedError);
    await expect(tabs.changeTables(tab.id, { action: 'agregar', tableId: m3, version: tab.version }, CAJA)).rejects.toBeInstanceOf(TableOccupiedError);
    tab = await tabs.changeTables(tab.id, { action: 'quitar', tableId: m5, version: tab.version }, CAJA);
    const only = await errorOf(tabs.changeTables(tab.id, { action: 'quitar', tableId: m6, version: tab.version }, CAJA));
    expect((only as TabValidationError).fields.tableId).toMatch(/al menos una mesa/);
    expect((await tabs.history(tab.id)).map((event) => event.action)).toEqual(['abierta', 'mesa_movida', 'mesa_agregada', 'mesa_quitada']);
  });

  it('CA-58-10 y PT-58-9: con consumo solo cancela quien gestiona y con motivo; con un comensal cobrado no; vacía, cualquiera', async () => {
    const { tabs, tables, mesas, open, add, charge, agua } = await setup();
    let tab = await open();
    tab = await add(tab, 1, [{ unitKey: unitKeyOf(agua.id), quantity: 1 }]);
    await expect(tabs.cancel(tab.id, { reason: 'Se fueron', version: tab.version }, CAJA, { canManage: false })).rejects.toBeInstanceOf(TabForbiddenError);
    const noReason = await errorOf(tabs.cancel(tab.id, { version: tab.version }, ANA, { canManage: true }));
    expect((noReason as TabValidationError).fields).toEqual({ reason: 'Escribe por qué se cancela la cuenta.' });
    const cancelled = await tabs.cancel(tab.id, { reason: 'Se fueron sin pedir', version: tab.version }, ANA, { canManage: true });
    expect([cancelled.status, cancelled.cancelReason, cancelled.cancelledByName, (await tables.get(mesas[0]?.id ?? 0)).openTabId]).toEqual(['cancelada', 'Se fueron sin pedir', ANA.name, null]);

    const empty = await open();
    await expect(tabs.cancel(empty.id, { version: empty.version }, CAJA, { canManage: false })).resolves.toMatchObject({ status: 'cancelada', cancelReason: null });

    let mixed = await open();
    mixed = await tabs.addDiner(mixed.id, { version: mixed.version }, CAJA);
    mixed = await add(mixed, 1, [{ unitKey: unitKeyOf(agua.id), quantity: 1 }]);
    mixed = await add(mixed, 2, [{ unitKey: unitKeyOf(agua.id), quantity: 1 }]);
    await charge(mixed, 1, [{ method: 'efectivo', amountCents: 2_500 }]);
    mixed = await tabs.get(mixed.id);
    await expect(tabs.cancel(mixed.id, { reason: 'Error', version: mixed.version }, ANA, { canManage: true })).rejects.toBeInstanceOf(TabHasChargedDinersError);
  });
});
