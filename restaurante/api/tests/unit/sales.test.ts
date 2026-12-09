import { describe, expect, it } from 'vitest';

import { createMemoryProductStore, type Product } from '@restaurante/core/catalog';
import {
  SaleDocumentNotReversibleError,
  createInventoryRepository,
  createKardexRepository,
  createMemoryInventoryStore,
  createRecipeRepository,
  createReportRepository,
  formatDecimal,
} from '@restaurante/core/inventory';
import {
  SaleAlreadyCancelledError,
  SaleForbiddenError,
  SaleKeyReusedError,
  SalePriceChangedError,
  SaleValidationError,
  createMemorySalesStore,
  createSaleLinkRepository,
  createSaleRepository,
  orderKey,
  pieceKey,
  unitKeyOf,
  variantKey,
} from '@restaurante/core/sales';

/**
 * Ventas T1 (REQ-F-056) sobre los stores en memoria: descuento por receta en el documento `venta`, pagos, folio,
 * doble envío, enlaces con historial, pendientes, anulación, captura diferida y la columna «Venta» del reporte de
 * consumo. La concurrencia real se prueba contra MySQL en `landing-pages/tests/integration/prisma-sales.test.ts`.
 * Datos ficticios.
 */

const TZ = 'America/Mexico_City';
const ANA = { id: 7, name: 'Ana Gerente' };
const CAJA = { id: 9, name: 'Carlos Cajero' };
const q3 = (value: bigint | null) => (value === null ? null : formatDecimal(value, 3));
const c4 = (value: bigint | null) => (value === null ? null : formatDecimal(value, 4));
/** Instante UTC de una hora local de Ciudad de México (UTC-6, sin horario de verano). */
const local = (day: string, time: string) => new Date(`${day}T${time}-06:00`);

let nextProductId = 1;
function product(overrides: Partial<Product> & Pick<Product, 'business' | 'category' | 'name'>): Product {
  const id = nextProductId++;
  return {
    id,
    slug: `producto-${id}`,
    detailsType: overrides.business === 'birria' ? 'portion' : null,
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

async function setup() {
  const clock = { now: local('2026-12-09', '13:00:00') };
  const now = () => clock.now;
  const store = createMemoryInventoryStore();
  const productStore = createMemoryProductStore();
  const inventory = createInventoryRepository({ store, now });
  const kardex = createKardexRepository({ store, timeZone: TZ, now });
  const recipes = createRecipeRepository({ store, now });
  const reports = createReportRepository({ store, timeZone: TZ, now });
  const salesStore = createMemorySalesStore({ inventory: store, products: productStore });
  const sales = createSaleRepository({ store: salesStore, timeZone: TZ, now });
  const links = createSaleLinkRepository({ store: salesStore, now });

  const molote = product({ business: 'molotes', category: 'platillo', name: 'Molote de queso', priceCents: 2000, orderPriceCents: 5500, orderQuantity: 3 });
  const agua = product({ business: 'molotes', category: 'bebida', name: 'Agua de horchata', priceCents: 2500 });
  const taco = product({ business: 'birria', category: 'platillo', name: 'Taco de birria', priceCents: 3500 });
  const consome = product({ business: 'birria', category: 'platillo', name: 'Consomé', priceCents: null });
  const bebidas = product({
    business: 'birria',
    category: 'platillo',
    detailsType: 'variants',
    name: 'Bebidas Frías',
    variants: [
      { label: 'Coca-Cola Vidrio', priceCents: 3000, description: 'Refresco', available: true },
      { label: 'Aguas Frescas', priceCents: 2500, description: 'Del día', available: false },
    ],
  });
  const borrado = product({ business: 'birria', category: 'platillo', name: 'Producto eliminado', priceCents: 1000, deleted: true, deletedAt: new Date(0) });
  productStore.state.products.push(molote, agua, taco, consome, bebidas, borrado);

  const insumos = await inventory.createCategory({ name: 'Insumos' }, ANA);
  const masa = await inventory.createItem({ type: 'insumo', categoryId: insumos.id, name: 'Masa', baseUnit: 'g', keyInput: true }, ANA);
  const queso = await inventory.createItem({ type: 'insumo', categoryId: insumos.id, name: 'Queso', baseUnit: 'g' }, ANA);
  const carne = await inventory.createItem({ type: 'intermedio', categoryId: insumos.id, name: 'Carne de birria', baseUnit: 'g' }, ANA);
  const moloteItem = await inventory.createItem({ type: 'compuesto', categoryId: insumos.id, name: 'Molote de queso', baseUnit: 'pza' }, ANA);
  const tacoItem = await inventory.createItem({ type: 'compuesto', categoryId: insumos.id, name: 'Taco de birria', baseUnit: 'pza' }, ANA);
  const refrescos = await inventory.createItem({ kind: 'parent', type: 'reventa', categoryId: insumos.id, name: 'Refresco de vidrio' }, ANA);
  const coca = await inventory.createItem({ kind: 'variant', parentId: refrescos.id, name: 'Coca-Cola 500 ml', baseUnit: 'pza' }, ANA);
  const sidral = await inventory.createItem({ kind: 'variant', parentId: refrescos.id, name: 'Sidral 500 ml', baseUnit: 'pza' }, ANA);
  const line = (ingredientId: number, quantity: string, unit = 'g') => ({ ingredientId, quantity, unit, wastePercent: '0' });
  await recipes.saveVersion(moloteItem.id, { baseVersionId: null, yieldQuantity: '1', lines: [line(masa.id, '90'), line(queso.id, '40')] }, ANA);
  await recipes.saveVersion(tacoItem.id, { baseVersionId: null, yieldQuantity: '1', lines: [line(carne.id, '80'), line(masa.id, '30')] }, ANA);

  const buy = (itemId: number, quantity: string, unit: string, amount: string) => kardex.createPurchase({ occurredOn: '2026-12-09', lines: [{ itemId, quantity, unit, amount }] }, ANA);
  await buy(masa.id, '10000', 'g', '200.00'); // 0.0200 por g
  await buy(queso.id, '100', 'g', '20.00'); // 0.2000 por g
  await buy(carne.id, '1000', 'g', '300.00'); // 0.3000 por g
  await buy(sidral.id, '10', 'pza', '150.00'); // 15.0000 por pza

  await links.setLink(pieceKey(molote.id), { itemId: moloteItem.id, quantity: '1' }, ANA);
  await links.setLink(orderKey(molote.id), { itemId: moloteItem.id, quantity: '3' }, ANA);
  await links.setLink(unitKeyOf(taco.id), { itemId: tacoItem.id, quantity: '1' }, ANA);
  await links.setLink(variantKey(bebidas.id, 'Coca-Cola Vidrio'), { itemId: refrescos.id, quantity: '1' }, ANA);

  let request = 0;
  const requestId = () => `solicitud-prueba-${String(++request).padStart(4, '0')}`;
  const stockOf = async (itemId: number) => (await store.read((reader) => reader.stockRows([itemId]))).get(itemId);
  return { clock, now, store, productStore, salesStore, inventory, kardex, recipes, reports, sales, links, requestId, stockOf, molote, agua, taco, consome, bebidas, borrado, masa, queso, carne, moloteItem, tacoItem, refrescos, coca, sidral };
}

async function fieldsOf(promise: Promise<unknown>): Promise<Record<string, string>> {
  const error: unknown = await promise.then(
    () => null,
    (err: unknown) => err,
  );
  expect(error).toBeInstanceOf(SaleValidationError);
  return (error as SaleValidationError).fields;
}

describe('descuento por receta (REQ-F-056, RF-4 y RF-5)', () => {
  it('CA-1, CA-2, CA-3, CA-6 y CA-12: órdenes, pieza e Intermedio en una venta; una salida por artículo al CPP; se permite el negativo', async () => {
    const { sales, kardex, store, requestId, stockOf, molote, taco, masa, queso, carne } = await setup();
    const { sale, replayed } = await sales.create(
      {
        business: 'molotes',
        lines: [
          { unitKey: orderKey(molote.id), quantity: 2 },
          { unitKey: pieceKey(molote.id), quantity: 1 },
        ],
        payments: [
          { method: 'efectivo', amountCents: 5000 },
          { method: 'tarjeta', amountCents: 8000 },
        ],
        expectedTotalCents: 13000,
      },
      CAJA,
      { requestId: requestId(), canManage: false },
    );
    expect(replayed).toBe(false);
    // CA-1 y CA-2: 2 órdenes × 3 + 1 pieza = 7 molotes → 630 g de masa y 280 g de queso, un solo movimiento cada uno (CA-3).
    expect(sale.lines.map((line) => [line.unitLabel, line.unitPriceCents, line.quantity, line.amountCents])).toEqual([
      ['Orden de 3', 5500, 2, 11000],
      ['Pieza', 2000, 1, 2000],
    ]);
    expect(sale.payments).toEqual([
      { method: 'efectivo', amountCents: 5000 },
      { method: 'tarjeta', amountCents: 8000 },
    ]);
    const detail = await kardex.getDocument(sale.documentId ?? 0);
    expect(detail.document.type).toBe('venta');
    expect(detail.document.reference).toBe(`V-${sale.folio}`);
    const movements = store.state.movements.filter((movement) => movement.documentId === sale.documentId);
    expect(movements.map((movement) => [movement.itemId, q3(movement.quantity), c4(movement.unitCost), c4(movement.lineTotal)])).toEqual([
      [masa.id, '-630.000', '0.0200', '12.6000'],
      [queso.id, '-280.000', '0.2000', '56.0000'],
    ]);
    // Costo por línea: orden 540 g + 240 g; pieza 90 g + 40 g.
    expect(sale.lines.map((line) => c4(line.costValue))).toEqual(['58.8000', '9.8000']);
    expect(c4(sale.costTotal)).toBe('68.6000');
    expect(sale.costIncomplete).toBe(false);
    // CA-12: el queso queda en −180 g, la venta se registra y aparece en críticos.
    expect(q3((await stockOf(queso.id))?.quantity ?? null)).toBe('-180.000');
    expect((await kardex.listReorder()).entries.find((entry) => entry.item.id === queso.id)?.status).toBe('critical');

    // CA-6: el Intermedio sale de su propia existencia (80 g), no de los insumos de su receta.
    const { sale: birria } = await sales.create(
      { business: 'birria', lines: [{ unitKey: unitKeyOf(taco.id), quantity: 1 }], payments: [{ method: 'transferencia', amountCents: 3500 }], expectedTotalCents: 3500 },
      CAJA,
      { requestId: requestId(), canManage: false },
    );
    const tacoMoves = store.state.movements.filter((movement) => movement.documentId === birria.documentId);
    expect(tacoMoves.map((movement) => [movement.itemId, q3(movement.quantity)])).toEqual([
      [carne.id, '-80.000'],
      [masa.id, '-30.000'],
    ]);
    expect(q3((await stockOf(carne.id))?.quantity ?? null)).toBe('920.000');
  });

  it('CA-4: un enlace a un padre exige la variante; con «Sidral» sale 1 pza de esa variante', async () => {
    const { sales, store, requestId, bebidas, sidral, coca } = await setup();
    const unitKey = variantKey(bebidas.id, 'Coca-Cola Vidrio');
    const input = (variantItemId?: number) => ({ business: 'birria', lines: [{ unitKey, quantity: 1, variantItemId }], payments: [{ method: 'efectivo', amountCents: 3000 }], expectedTotalCents: 3000 });
    expect(await fieldsOf(sales.create(input(), CAJA, { requestId: requestId(), canManage: false }))).toEqual({ 'lines.0.variant': 'Elige la variante.' });
    expect(store.state.documents.filter((document) => document.type === 'venta')).toHaveLength(0);
    const { sale } = await sales.create(input(sidral.id), CAJA, { requestId: requestId(), canManage: false });
    expect(sale.lines[0]?.variantItemId).toBe(sidral.id);
    expect(store.state.movements.filter((movement) => movement.documentId === sale.documentId).map((movement) => [movement.itemId, q3(movement.quantity)])).toEqual([[sidral.id, '-1.000']]);
    // Coca-Cola no tiene CPP: la venta se registra con «Costo incompleto» (CA-14).
    const { sale: sinCosto } = await sales.create(input(coca.id), CAJA, { requestId: requestId(), canManage: false });
    expect([sinCosto.costIncomplete, sinCosto.lines[0]?.costIncomplete]).toEqual([true, true]);
  });

  it('CA-13 y CA-14: sin enlace o sin receta vigente se registra «Sin descuento» y aparece en pendientes', async () => {
    const { sales, links, recipes, store, requestId, agua, molote, moloteItem } = await setup();
    const current = await recipes.getRecipe(moloteItem.id);
    await recipes.closeRecipe(moloteItem.id, { baseVersionId: current.current?.version.id }, ANA);
    const { sale } = await sales.create(
      {
        business: 'molotes',
        lines: [
          { unitKey: unitKeyOf(agua.id), quantity: 1 },
          { unitKey: pieceKey(molote.id), quantity: 1 },
        ],
        payments: [{ method: 'efectivo', amountCents: 4500 }],
        expectedTotalCents: 4500,
      },
      CAJA,
      { requestId: requestId(), canManage: false },
    );
    expect(sale.lines.map((line) => line.noDiscountReason)).toEqual(['sin_enlace', 'sin_receta']);
    expect([sale.noDiscount, sale.documentId]).toEqual([true, null]);
    expect(store.state.documents.filter((document) => document.type === 'venta')).toHaveLength(0);
    const pending = await sales.pending();
    expect(pending.rows.map((row) => [row.sale.folio, row.line.noDiscountReason])).toEqual([
      [sale.folio, 'sin_enlace'],
      [sale.folio, 'sin_receta'],
    ]);
    expect((await links.unlinkedUnits()).map((unit) => unit.key)).toContain(unitKeyOf(agua.id));
  });
});

describe('redondeo y límites (REQ-F-056, DT-5 y DT-13)', () => {
  it('DT-5: el consumo de dos líneas se suma como fracción exacta y se redondea una vez, a la mitad hacia arriba; un consumo que queda en 0.000 no es «Costo incompleto»', async () => {
    const { sales, inventory, recipes, links, kardex, store, requestId, agua } = await setup();
    const insumos = await inventory.createCategory({ name: 'Condimentos' }, ANA);
    const sal = await inventory.createItem({ type: 'insumo', categoryId: insumos.id, name: 'Sal', baseUnit: 'g' }, ANA);
    const preparada = await inventory.createItem({ type: 'compuesto', categoryId: insumos.id, name: 'Agua preparada', baseUnit: 'pza' }, ANA);
    // 1 g por cada 2 500 pza: 0.0004 g por pieza.
    await recipes.saveVersion(preparada.id, { baseVersionId: null, yieldQuantity: '2500', lines: [{ ingredientId: sal.id, quantity: '1', unit: 'g', wastePercent: '0' }] }, ANA);
    await kardex.createPurchase({ occurredOn: '2026-12-09', lines: [{ itemId: sal.id, quantity: '1000', unit: 'g', amount: '20.00' }] }, ANA);
    await links.setLink(unitKeyOf(agua.id), { itemId: preparada.id, quantity: '1' }, ANA);
    const sell = (lines: number) =>
      sales.create(
        { business: 'molotes', lines: Array.from({ length: lines }, () => ({ unitKey: unitKeyOf(agua.id), quantity: 1 })), payments: [{ method: 'efectivo', amountCents: 2500 * lines }], expectedTotalCents: 2500 * lines },
        CAJA,
        { requestId: requestId(), canManage: false },
      );
    // 0.0004 + 0.0004 = 0.0008 → 0.001 (redondear cada línea daría 0 y truncar el total, también 0).
    const { sale } = await sell(2);
    expect(store.state.movements.filter((movement) => movement.documentId === sale.documentId).map((movement) => [movement.itemId, q3(movement.quantity)])).toEqual([[sal.id, '-0.001']]);
    expect([sale.costIncomplete, sale.noDiscount]).toEqual([false, false]);
    // DEF-001: una sola pieza consume 0.0004 → 0.000: sin salida, sin documento y sin marca ni pendiente.
    const { sale: tiny } = await sell(1);
    expect([tiny.documentId, tiny.costIncomplete, tiny.lines[0]?.costIncomplete, tiny.noDiscount]).toEqual([null, false, false, false]);
    expect((await sales.pending()).rows).toEqual([]);
  });

  it('DT-13: un consumo mayor que el máximo se señala en su línea y un total mayor que el tope por venta tiene su propio mensaje', async () => {
    const { sales, links, productStore, requestId, molote, agua, taco, sidral } = await setup();
    await links.setLink(unitKeyOf(agua.id), { itemId: sidral.id, quantity: '9999999999' }, ANA);
    const fields = await fieldsOf(
      sales.create(
        {
          business: 'molotes',
          lines: [
            { unitKey: pieceKey(molote.id), quantity: 1 },
            { unitKey: unitKeyOf(agua.id), quantity: 2 },
          ],
          payments: [{ method: 'efectivo', amountCents: 7000 }],
          expectedTotalCents: 7000,
        },
        CAJA,
        { requestId: requestId(), canManage: false },
      ),
    );
    expect(Object.keys(fields)).toEqual(['lines.1']);
    expect(fields['lines.1']).toContain('Sidral 500 ml');

    const saved = productStore.state.products.find((entry) => entry.id === taco.id);
    if (saved) saved.priceCents = 2_000_000;
    const huge = { business: 'birria', lines: [{ unitKey: unitKeyOf(taco.id), quantity: 51 }] };
    expect(await fieldsOf(sales.preview(huge))).toEqual({ total: 'El total supera el máximo por venta ($1000000.00): divide la venta.' });
    expect(await fieldsOf(sales.create({ ...huge, payments: [{ method: 'efectivo', amountCents: 102_000_000 }], expectedTotalCents: 102_000_000 }, CAJA, { requestId: requestId(), canManage: false }))).toEqual({
      'payments.0.amount': 'El importe supera el máximo por venta ($1000000.00): divide la venta.',
      expectedTotalCents: 'El importe supera el máximo por venta ($1000000.00): divide la venta.',
    });
  });
});

describe('registro de la venta (REQ-F-056, RF-2, RF-3 y RF-6)', () => {
  it('CA-8: los pagos deben sumar el total al centavo; DT-7: un total distinto del vigente se rechaza', async () => {
    const { sales, requestId, taco } = await setup();
    const input = (payments: { method: string; amountCents: number }[], expectedTotalCents = 7000) => ({ business: 'birria', lines: [{ unitKey: unitKeyOf(taco.id), quantity: 2 }], payments, expectedTotalCents });
    expect((await fieldsOf(sales.create(input([{ method: 'efectivo', amountCents: 6000 }]), CAJA, { requestId: requestId(), canManage: false }))).payments).toBe(
      'Los pagos suman $60.00 y el total es $70.00: faltan $10.00.',
    );
    expect((await fieldsOf(sales.create(input([{ method: 'efectivo', amountCents: 8000 }]), CAJA, { requestId: requestId(), canManage: false }))).payments).toBe(
      'Los pagos suman $80.00 y el total es $70.00: sobran $10.00.',
    );
    await expect(sales.create(input([{ method: 'efectivo', amountCents: 6000 }], 6000), CAJA, { requestId: requestId(), canManage: false })).rejects.toBeInstanceOf(SalePriceChangedError);
    const { sale } = await sales.create(
      input([
        { method: 'efectivo', amountCents: 3000 },
        { method: 'tarjeta', amountCents: 4000 },
      ]),
      CAJA,
      { requestId: requestId(), canManage: false },
    );
    expect(sale.payments).toHaveLength(2);
  });

  it('CA-9 y CA-10: folio creciente, fecha del negocio a medianoche y un solo registro ante un reenvío', async () => {
    const { clock, sales, store, requestId, taco } = await setup();
    const input = { business: 'birria', lines: [{ unitKey: unitKeyOf(taco.id), quantity: 1 }], payments: [{ method: 'efectivo', amountCents: 3500 }], expectedTotalCents: 3500 };
    clock.now = local('2026-12-09', '23:59:59');
    const id = requestId();
    const first = await sales.create(input, CAJA, { requestId: id, canManage: false });
    const again = await sales.create(input, CAJA, { requestId: id, canManage: false });
    expect([again.replayed, again.sale.id]).toEqual([true, first.sale.id]);
    expect(store.state.documents.filter((document) => document.type === 'venta')).toHaveLength(1);
    await expect(sales.create({ ...input, lines: [{ unitKey: unitKeyOf(taco.id), quantity: 2 }], payments: [{ method: 'efectivo', amountCents: 7000 }], expectedTotalCents: 7000 }, CAJA, { requestId: id, canManage: false })).rejects.toBeInstanceOf(
      SaleKeyReusedError,
    );
    clock.now = local('2026-12-10', '00:00:01');
    const next = await sales.create(input, CAJA, { requestId: requestId(), canManage: false });
    expect([first.sale.businessDate, next.sale.businessDate]).toEqual(['2026-12-09', '2026-12-10']);
    expect(next.sale.folio).toBe(first.sale.folio + 1);
  });

  it('CA-11: solo las unidades con precio del negocio, sin eliminados; «no disponible» se ofrece con marca', async () => {
    const { sales, molote, agua, consome, bebidas, borrado, sidral, coca } = await setup();
    const birria = await sales.options({ business: 'birria' }, CAJA);
    expect(birria.units.map((unit) => [unit.productName, unit.label, unit.available])).toEqual([
      ['Taco de birria', null, true],
      ['Bebidas Frías', 'Coca-Cola Vidrio', true],
      ['Bebidas Frías', 'Aguas Frescas', false],
    ]);
    expect(birria.units.some((unit) => unit.productId === consome.id || unit.productId === borrado.id)).toBe(false);
    expect(birria.units.find((unit) => unit.productId === bebidas.id)?.variants?.map((variant) => variant.id).sort()).toEqual([coca.id, sidral.id].sort());
    const molotes = await sales.options({ business: 'molotes' }, CAJA);
    expect(molotes.units.map((unit) => unit.productId)).toEqual([molote.id, molote.id, agua.id]);
    // DT-11: un miércoles se propone Molotes.
    expect(birria.proposedBusiness).toBe('molotes');
  });

  it('CA-17: captura diferida solo con permiso y nota; queda con la fecha del negocio declarada', async () => {
    const { sales, store, requestId, taco } = await setup();
    const input = { business: 'birria', lines: [{ unitKey: unitKeyOf(taco.id), quantity: 1 }], payments: [{ method: 'efectivo', amountCents: 3500 }], expectedTotalCents: 3500 };
    await expect(sales.create({ ...input, soldAt: '2026-12-06T14:30', lateNote: 'Sin red' }, CAJA, { requestId: requestId(), canManage: false })).rejects.toBeInstanceOf(SaleForbiddenError);
    expect(await fieldsOf(sales.create({ ...input, soldAt: '2026-12-06T14:30' }, ANA, { requestId: requestId(), canManage: true }))).toEqual({ lateNote: 'Escribe por qué se registra con otra fecha.' });
    expect((await fieldsOf(sales.create({ ...input, soldAt: '2026-12-10T10:00', lateNote: 'x' }, ANA, { requestId: requestId(), canManage: true }))).soldAt).toContain('futuras');
    const { sale } = await sales.create({ ...input, soldAt: '2026-12-06T14:30', lateNote: 'Sin red el sábado' }, ANA, { requestId: requestId(), canManage: true });
    expect([sale.businessDate, sale.soldAt.toISOString(), sale.lateNote]).toEqual(['2026-12-06', '2026-12-06T20:30:00.000Z', 'Sin red el sábado']);
    expect(store.state.documents.find((document) => document.id === sale.documentId)?.occurredOn).toBe('2026-12-06');
  });
});

describe('enlaces, anulación y reportes (REQ-F-056, RF-1, RF-8 y RF-10)', () => {
  it('CA-5 y CA-7: cambiar el enlace, la receta o el precio no altera las ventas anteriores; el historial guarda antes y después', async () => {
    const { sales, links, recipes, productStore, store, requestId, molote, moloteItem, masa } = await setup();
    const input = { business: 'molotes', lines: [{ unitKey: pieceKey(molote.id), quantity: 1 }], payments: [{ method: 'efectivo', amountCents: 2000 }], expectedTotalCents: 2000 };
    const { sale } = await sales.create(input, CAJA, { requestId: requestId(), canManage: false });
    const link = (await links.listUnits({ business: 'molotes' })).units.find((entry) => entry.unit.key === pieceKey(molote.id))?.link;
    await links.setLink(pieceKey(molote.id), { itemId: moloteItem.id, quantity: '2', version: link?.version }, ANA);
    const current = await recipes.getRecipe(moloteItem.id);
    await recipes.saveVersion(moloteItem.id, { baseVersionId: current.current?.version.id ?? null, yieldQuantity: '1', lines: [{ ingredientId: masa.id, quantity: '100', unit: 'g', wastePercent: '0' }] }, ANA);
    const saved = productStore.state.products.find((entry) => entry.id === molote.id);
    if (saved) saved.priceCents = 2400;

    const after = await sales.get(sale.id);
    expect([after.lines[0]?.unitPriceCents, q3(after.lines[0]?.linkQuantity ?? null), c4(after.costTotal)]).toEqual([2000, '1.000', '9.8000']);
    expect(store.state.movements.filter((movement) => movement.documentId === sale.documentId).map((movement) => q3(movement.quantity))).toEqual(['-90.000', '-40.000']);
    const history = await links.history(pieceKey(molote.id));
    expect(history.changes.map((change) => [change.action, q3(change.quantityBefore), q3(change.quantityAfter), change.actorName, change.unitLabel])).toEqual([
      ['cambiar', '1.000', '2.000', 'Ana Gerente', 'Molote de queso · Pieza'],
      ['crear', null, '1.000', 'Ana Gerente', 'Molote de queso · Pieza'],
    ]);
    const next = await sales.create({ ...input, payments: [{ method: 'efectivo', amountCents: 4800 }], lines: [{ unitKey: pieceKey(molote.id), quantity: 2 }], expectedTotalCents: 4800 }, CAJA, {
      requestId: requestId(),
      canManage: false,
    });
    // 2 piezas × 2 (enlace nuevo) × 100 g (receta nueva).
    expect(store.state.movements.filter((movement) => movement.documentId === next.sale.documentId).map((movement) => q3(movement.quantity))).toEqual(['-400.000']);
  });

  it('CA-16: la anulación con motivo devuelve las existencias, conserva el folio y no se repite; el Kardex no revierte una venta', async () => {
    const { sales, kardex, requestId, stockOf, molote, masa, queso } = await setup();
    const before = [(await stockOf(masa.id))?.quantity, (await stockOf(queso.id))?.quantity];
    const { sale } = await sales.create(
      { business: 'molotes', lines: [{ unitKey: orderKey(molote.id), quantity: 1 }], payments: [{ method: 'efectivo', amountCents: 5500 }], expectedTotalCents: 5500 },
      CAJA,
      { requestId: requestId(), canManage: false },
    );
    await expect(kardex.reverseDocument(sale.documentId ?? 0, { reason: 'Desde el Kardex' }, ANA)).rejects.toBeInstanceOf(SaleDocumentNotReversibleError);
    expect(await fieldsOf(sales.cancel(sale.id, {}, ANA))).toEqual({ reason: 'Escribe el motivo de la anulación.' });
    const cancelled = await sales.cancel(sale.id, { reason: 'Captura duplicada' }, ANA);
    expect([cancelled.status, cancelled.folio, cancelled.cancelReason, cancelled.cancelledByName, cancelled.lines.length]).toEqual(['anulada', sale.folio, 'Captura duplicada', 'Ana Gerente', 1]);
    expect([(await stockOf(masa.id))?.quantity, (await stockOf(queso.id))?.quantity]).toEqual(before);
    await expect(sales.cancel(sale.id, { reason: 'Otra vez' }, ANA)).rejects.toBeInstanceOf(SaleAlreadyCancelledError);
    expect((await sales.list({ status: 'anulada' })).sales.map((entry) => entry.id)).toEqual([sale.id]);
  });

  it('CA-15: la columna «Venta» del consumo es lo vendido menos lo anulado y entra en el total', async () => {
    const { sales, reports, requestId, molote, masa } = await setup();
    const sell = (quantity: number) =>
      sales.create(
        { business: 'molotes', lines: [{ unitKey: pieceKey(molote.id), quantity }], payments: [{ method: 'efectivo', amountCents: 2000 * quantity }], expectedTotalCents: 2000 * quantity },
        CAJA,
        { requestId: requestId(), canManage: false },
      );
    await sell(2);
    const wrong = await sell(1);
    await sales.cancel(wrong.sale.id, { reason: 'Error de captura' }, ANA);
    const report = await reports.consumption({ from: '2026-12-01', to: '2026-12-09' });
    const row = report.rows.find((entry) => entry.item.id === masa.id);
    // 2 piezas × 90 g = 180 g a 0.02: $3.60; la anulada se compensa.
    expect([q3(row?.sale.quantity ?? null), formatDecimal(row?.sale.value ?? 0n, 2), q3(row?.total.quantity ?? null), formatDecimal(report.totals.sale.value, 2)]).toEqual(['180.000', '3.60', '180.000', '3.60']);
  });
});
