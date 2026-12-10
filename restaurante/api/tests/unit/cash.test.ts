import { describe, expect, it } from 'vitest';

import { createMemoryProductStore, type Product } from '@restaurante/core/catalog';
import { createMemoryInventoryStore } from '@restaurante/core/inventory';
import {
  CashAlreadyCutError,
  CashKeyReusedError,
  CashSessionClosedError,
  CashSessionOpenError,
  CashValidationError,
  PaymentMethodProtectedError,
  SaleKeyReusedError,
  SaleValidationError,
  createCashRepository,
  createMemorySalesStore,
  createPaymentMethodRepository,
  createSaleRepository,
  suggestedTips,
  unitKeyOf,
  type SalePayment,
} from '@restaurante/core/sales';

/**
 * Caja de E2 T2 (REQ-F-057) sobre los stores en memoria: catálogo de formas de pago, apertura con fondo, propina,
 * movimientos, cortes X y Z ciego con su copia fija y su anexo, y la asignación de cada venta a su sesión. La
 * concurrencia real (dos aperturas, venta contra Z) se prueba contra MySQL en
 * `landing-pages/tests/integration/prisma-cash.test.ts`. Datos ficticios.
 */

const TZ = 'America/Mexico_City';
const ANA = { id: 7, name: 'Ana Gerente' };
const CAJA = { id: 9, name: 'Carlos Cajero' };
const LUZ = { id: 11, name: 'Luz Cajera' };
/** Instante UTC de una hora local de Ciudad de México (UTC-6, sin horario de verano). */
const local = (day: string, time: string) => new Date(`${day}T${time}-06:00`);

function product(id: number, business: Product['business'], name: string, priceCents: number): Product {
  return {
    id,
    slug: `producto-${id}`,
    business,
    category: 'bebida',
    detailsType: null,
    name,
    description: null,
    label: null,
    priceCents,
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
  };
}

/** Conteo con estas piezas (`billete-100000`, `moneda-50`…) y otras monedas. */
const count = (pieces: Record<string, number>, otherCents = 0) => ({ pieces, otherCents });

function setup({ cashRequired = true } = {}) {
  const clock = { now: local('2026-12-09', '13:00:00') };
  const now = () => clock.now;
  const productStore = createMemoryProductStore();
  const salesStore = createMemorySalesStore({ inventory: createMemoryInventoryStore(), products: productStore });
  const sales = createSaleRepository({ store: salesStore, timeZone: TZ, now, cashRequired });
  const cash = createCashRepository({ store: salesStore, timeZone: TZ, now });
  const methods = createPaymentMethodRepository({ store: salesStore, now });
  const combo = product(1, 'birria', 'Combo familiar', 100_000);
  const taco = product(2, 'birria', 'Orden de tacos', 26_000);
  const molote = product(3, 'molotes', 'Molote', 2_000);
  productStore.state.products.push(combo, taco, molote);
  let request = 0;
  const requestId = () => `solicitud-caja-${String(++request).padStart(4, '0')}`;
  const sell = (
    item: Product,
    quantity: number,
    payments: SalePayment[],
    { actor = CAJA, tip, tipConfirmed, soldAt }: { actor?: { id: number; name: string }; tip?: { amountCents: number; method: string }; tipConfirmed?: boolean; soldAt?: string } = {},
  ) =>
    sales.create(
      {
        business: item.business,
        lines: [{ unitKey: unitKeyOf(item.id), quantity }],
        payments,
        expectedTotalCents: (item.priceCents ?? 0) * quantity,
        ...(tip ? { tip } : {}),
        ...(tipConfirmed === undefined ? {} : { tipConfirmed }),
        ...(soldAt ? { soldAt, lateNote: 'Se capturó después' } : {}),
      },
      actor,
      { requestId: requestId(), canManage: soldAt !== undefined },
    );
  const open = (pieces: Record<string, number>, note?: string, actor = CAJA) => cash.open({ count: count(pieces), ...(note ? { note } : {}) }, actor, { requestId: requestId() });
  return { clock, salesStore, sales, cash, methods, combo, taco, molote, requestId, sell, open };
}

async function errorOf(promise: Promise<unknown>): Promise<unknown> {
  return promise.then(
    () => null,
    (err: unknown) => err,
  );
}

describe('apertura y fondo sugerido (REQ-F-057, RF-T2-2 y RF-T2-3)', () => {
  it('CA-T2-2: con un fondo sugerido de $1 000, contar $950 exige la nota; con nota abre y guarda la diferencia', async () => {
    const { cash, open } = setup();
    const setting = await cash.setting();
    await cash.setSuggestedFloat({ amountCents: 100_000, version: setting.version }, ANA);
    expect((await cash.settingHistory()).map((change) => [change.beforeCents, change.afterCents, change.actorName])).toEqual([[0, 100_000, 'Ana Gerente']]);

    const fondo = { 'billete-50000': 1, 'billete-20000': 2, 'moneda-1000': 5 };
    const rejected = await errorOf(open(fondo));
    expect(rejected).toBeInstanceOf(CashValidationError);
    expect((rejected as CashValidationError).fields.note).toMatch(/\$950\.00.*\$1000\.00/);

    const { session } = await open(fondo, 'Faltaron monedas de cambio');
    expect([session.status, session.floatCents, session.suggestedFloatCents, session.floatCents - session.suggestedFloatCents]).toEqual(['abierta', 95_000, 100_000, -5_000]);
    expect(session.openCount.find((line) => line.denominationCents === 20_000 && line.kind === 'billete')).toEqual({ kind: 'billete', denominationCents: 20_000, pieces: 2, amountCents: 40_000 });
  });

  it('CA-T2-1 (núcleo) y PC-2: una sola sesión abierta; el reenvío devuelve la misma; tope de piezas', async () => {
    const { cash, requestId } = setup();
    const key = requestId();
    const first = await cash.open({ count: count({}) }, CAJA, { requestId: key });
    const again = await cash.open({ count: count({}) }, CAJA, { requestId: key });
    expect([again.replayed, again.session.id]).toEqual([true, first.session.id]);
    expect(await errorOf(cash.open({ count: count({ 'billete-100000': 1 }), note: 'Otro fondo' }, CAJA, { requestId: key }))).toBeInstanceOf(CashKeyReusedError);
    expect(await errorOf(cash.open({ count: count({}) }, LUZ, { requestId: requestId() }))).toBeInstanceOf(CashSessionOpenError);
    const tooMany = await errorOf(cash.close({ sessionId: first.session.id, cash: count({ 'moneda-50': 10_000 }) }, CAJA, { requestId: requestId() }));
    expect((tooMany as CashValidationError).fields['cash.moneda-50']).toMatch(/0 a 9,999/);
  });
});

describe('venta, propina y sesión (REQ-F-057, RF-T2-4, RF-T2-6 y PC-8)', () => {
  it('CA-T2-3: con la caja cerrada no se vende; con `cashRequired: false` la venta queda «anterior a la caja»', async () => {
    const { sell, combo } = setup();
    expect(await errorOf(sell(combo, 1, [{ method: 'efectivo', amountCents: 100_000 }]))).toBeInstanceOf(CashSessionClosedError);
    const legacy = setup({ cashRequired: false });
    const { sale } = await legacy.sell(legacy.combo, 1, [{ method: 'efectivo', amountCents: 100_000 }]);
    expect([sale.cashSessionId, sale.cashAssignment]).toEqual([null, null]);
  });

  it('CA-T2-4, PT-4 y PC-6: la propina va aparte del total, en una forma pagada que no supera, y si pasa del total se confirma', async () => {
    const { cash, open, sell, taco } = setup();
    await open({});
    const { sale } = await sell(taco, 1, [{ method: 'efectivo', amountCents: 20_000 }, { method: 'tarjeta', amountCents: 8_600 }], { tip: { amountCents: 2_600, method: 'tarjeta' } });
    expect([sale.totalCents, sale.tipCents, sale.tipMethod, sale.cashAssignment]).toEqual([26_000, 2_600, 'tarjeta', 'sesion']);

    const short = await errorOf(sell(taco, 1, [{ method: 'efectivo', amountCents: 20_000 }, { method: 'tarjeta', amountCents: 6_000 }], { tip: { amountCents: 2_600, method: 'tarjeta' } }));
    expect((short as SaleValidationError).fields.payments).toBe('Los pagos suman $260.00 y el total más la propina es $286.00: faltan $26.00.');
    const overTip = await errorOf(sell(taco, 1, [{ method: 'efectivo', amountCents: 26_600 }, { method: 'tarjeta', amountCents: 1_000 }], { tip: { amountCents: 1_600, method: 'tarjeta' } }));
    expect((overTip as SaleValidationError).fields['tip.amount']).toBe('La propina en Tarjeta ($16.00) supera el pago en Tarjeta ($10.00).');
    const unpaid = await errorOf(sell(taco, 1, [{ method: 'efectivo', amountCents: 27_000 }], { tip: { amountCents: 1_000, method: 'tarjeta' } }));
    expect(Object.keys((unpaid as SaleValidationError).fields)).toEqual(['tip.method']);

    const big = [{ method: 'efectivo', amountCents: 56_000 }];
    expect(Object.keys(((await errorOf(sell(taco, 1, big, { tip: { amountCents: 30_000, method: 'efectivo' } }))) as SaleValidationError).fields)).toEqual(['tipConfirmed']);
    const confirmed = await sell(taco, 1, big, { tip: { amountCents: 30_000, method: 'efectivo' }, tipConfirmed: true });
    expect(confirmed.sale.tipCents).toBe(30_000);
    // O-2: la venta pagada con Efectivo y Tarjeta cuenta una sola vez en el desglose.
    const { figures } = await cash.cutX();
    expect([figures.saleCount, figures.breakdown.reduce((sum, row) => sum + row.saleCount, 0)]).toEqual([2, 2]);
  });

  it('PC-5 (DEF-004): las propinas sugeridas son el 10, 15 y 20 % del total, redondeadas al centavo con la mitad hacia arriba', () => {
    expect(suggestedTips(26_000)).toEqual([
      { percent: 10, amountCents: 2_600 },
      { percent: 15, amountCents: 3_900 },
      { percent: 20, amountCents: 5_200 },
    ]);
    // 10 % de $10.05 = 100.5 ¢ -> 101; 15 % = 150.75 -> 151; 20 % = 201 exacto. 15 % de $0.10 = 1.5 ¢ -> 2.
    expect(suggestedTips(1_005).map((tip) => tip.amountCents)).toEqual([101, 151, 201]);
    expect(suggestedTips(10).map((tip) => tip.amountCents)).toEqual([1, 2, 2]);
    expect(suggestedTips(0).map((tip) => tip.amountCents)).toEqual([0, 0, 0]);
  });

  it('CA-T2-4 y RN-T2-2: la propina es parte de la huella de la venta; con la misma clave y otra propina, no se reenvía', async () => {
    const { sales, open, taco, requestId } = setup();
    await open({});
    const key = requestId();
    // Mismos pagos; solo cambia la forma en que se dejó la propina.
    const input = (tipMethod: string) => ({
      business: taco.business,
      lines: [{ unitKey: unitKeyOf(taco.id), quantity: 1 }],
      payments: [{ method: 'efectivo', amountCents: 20_000 }, { method: 'tarjeta', amountCents: 7_000 }],
      expectedTotalCents: 26_000,
      tip: { amountCents: 1_000, method: tipMethod },
    });
    await sales.create(input('efectivo'), CAJA, { requestId: key, canManage: false });
    expect(await errorOf(sales.create(input('tarjeta'), CAJA, { requestId: key, canManage: false }))).toBeInstanceOf(SaleKeyReusedError);
  });

  it('CA-T2-14 y PT-1: la captura diferida va a la sesión abierta, al anexo de un Z o a «Fuera de corte»', async () => {
    const { clock, cash, open, sell, molote, requestId } = setup();
    // Intervalo de una sesión: [apertura, cierre).
    clock.now = local('2026-12-08', '09:00:00');
    const { session: first } = await open({});
    clock.now = local('2026-12-08', '18:00:00');
    await cash.close({ sessionId: first.id, cash: count({}), amounts: { tarjeta: 0, vales: 0 } }, CAJA, { requestId: requestId() });
    clock.now = local('2026-12-09', '10:00:00');
    const { session: second } = await open({});
    clock.now = local('2026-12-09', '13:00:00');
    const pay = [{ method: 'efectivo', amountCents: 2_000 }];
    const inOpen = await sell(molote, 1, pay, { actor: ANA, soldAt: '2026-12-09T11:30' });
    const inCut = await sell(molote, 1, pay, { actor: ANA, soldAt: '2026-12-08T12:00' });
    const outside = await sell(molote, 1, pay, { actor: ANA, soldAt: '2026-12-08T20:00' });
    const atOpening = await sell(molote, 1, pay, { actor: ANA, soldAt: '2026-12-09T10:00' });
    const atClosing = await sell(molote, 1, pay, { actor: ANA, soldAt: '2026-12-08T18:00' });
    expect([inOpen.sale, inCut.sale, outside.sale, atOpening.sale, atClosing.sale].map((sale) => [sale.cashAssignment, sale.cashSessionId])).toEqual([
      ['sesion', second.id],
      ['anexo', first.id],
      ['fuera_de_corte', null],
      ['sesion', second.id],
      ['fuera_de_corte', null],
    ]);
    expect((await cash.outOfCut()).items.map((sale) => sale.id).sort((a, b) => a - b)).toEqual([outside.sale.id, atClosing.sale.id]);
    const detail = await cash.cut(first.id);
    expect(detail.annex.entries.map((entry) => [entry.kind, entry.saleId])).toEqual([['captura_diferida', inCut.sale.id]]);
    expect(detail.annex.lines.find((line) => line.methodCode === 'efectivo')).toEqual({ methodCode: 'efectivo', methodName: 'Efectivo', expectedCents: 0, deltaCents: 2_000, recalculatedCents: 2_000 });
    // Sin caja obligatoria, lo que no cae en ninguna sesión es «anterior a la caja», no «Fuera de corte».
    const legacy = setup({ cashRequired: false });
    const { sale } = await legacy.sell(legacy.molote, 1, pay, { actor: ANA, soldAt: '2026-12-09T08:00' });
    expect([sale.cashAssignment, sale.cashSessionId]).toEqual([null, null]);
  });
});

describe('cortes X y Z ciego (REQ-F-057, RF-T2-8 a RF-T2-10)', () => {
  it('CA-T2-7, CA-T2-12 y PC-11: esperado en efectivo, faltante, desglose que suma y anuladas fuera del esperado', async () => {
    const { cash, sales, open, sell, combo, taco, requestId } = setup();
    const { session } = await open({ 'billete-100000': 1 }, 'Fondo de prueba');
    // Ventas en efectivo por $3 000 con $100 de propina en efectivo, de dos cajeros.
    await sell(combo, 2, [{ method: 'efectivo', amountCents: 210_000 }], { tip: { amountCents: 10_000, method: 'efectivo' } });
    await sell(combo, 1, [{ method: 'efectivo', amountCents: 100_000 }], { actor: LUZ });
    await sell(taco, 1, [{ method: 'tarjeta', amountCents: 26_000 }], { actor: LUZ });
    const { sale: cancelled } = await sell(taco, 1, [{ method: 'efectivo', amountCents: 26_000 }]);
    await sales.cancel(cancelled.id, { reason: 'Error de captura' }, ANA);
    await cash.addMovement({ type: 'entrada', amountCents: 20_000, reason: 'Cambio del banco' }, CAJA, { requestId: requestId() });
    await cash.addMovement({ type: 'retiro', amountCents: 50_000, reason: 'Depósito' }, CAJA, { requestId: requestId() });

    const x = await cash.cutX();
    const cashLine = x.figures.lines.find((line) => line.methodCode === 'efectivo');
    expect([cashLine?.salesCents, cashLine?.tipsCents, cashLine?.expectedCents]).toEqual([300_000, 10_000, 380_000]);
    expect([x.figures.saleCount, x.figures.cancelledCount, x.figures.cancelledCents]).toEqual([3, 1, 26_000]);
    expect((await cash.state()).countMethods.map((method) => method.code)).toEqual(['efectivo', 'tarjeta', 'vales']);

    const { cut } = await cash.close({ sessionId: session.id, cash: count({ 'billete-100000': 3, 'billete-50000': 1, 'billete-20000': 1, 'moneda-1000': 5 }), amounts: { tarjeta: 26_000, vales: 0 } }, CAJA, { requestId: requestId() });
    expect(cut.lines.map((line) => [line.methodCode, line.expectedCents, line.countedCents, line.differenceCents])).toEqual([
      ['efectivo', 380_000, 375_000, -5_000],
      ['tarjeta', 26_000, 26_000, 0],
      ['transferencia', 0, null, null],
      ['vales', 0, 0, 0],
    ]);
    const total = (rows: readonly { salesCents: number; tipsCents: number }[]) => rows.reduce((sum, row) => sum + row.salesCents + row.tipsCents, 0);
    expect(total(cut.breakdown)).toBe(total(cut.lines));
    expect(cut.breakdown.map((row) => [row.actorName, row.methodCode, row.salesCents, row.tipsCents, row.saleCount])).toEqual([
      ['Carlos Cajero', 'efectivo', 200_000, 10_000, 1],
      ['Luz Cajera', 'efectivo', 100_000, 0, 1],
      ['Luz Cajera', 'tarjeta', 26_000, 0, 1],
    ]);
    expect((await cash.state()).session).toBeNull();
  });

  it('CA-T2-8 (núcleo) y CA-T2-11: el Z se reenvía igual, no se recuenta, y una anulación posterior va al anexo sin tocar el Z', async () => {
    const { cash, sales, open, sell, combo, requestId } = setup();
    const { session } = await open({});
    const { sale } = await sell(combo, 1, [{ method: 'efectivo', amountCents: 100_000 }]);
    const key = requestId();
    const input = { sessionId: session.id, cash: count({ 'billete-100000': 1 }), amounts: { tarjeta: 0, vales: 0 } };
    const first = await cash.close(input, CAJA, { requestId: key });
    const again = await cash.close(input, CAJA, { requestId: key });
    expect([again.replayed, again.cut]).toEqual([true, first.cut]);
    expect(await errorOf(cash.close({ ...input, cash: count({ 'billete-100000': 2 }) }, CAJA, { requestId: key }))).toBeInstanceOf(CashKeyReusedError);
    expect(await errorOf(cash.close({ ...input, cash: count({ 'billete-100000': 2 }) }, CAJA, { requestId: requestId() }))).toBeInstanceOf(CashAlreadyCutError);

    await sales.cancel(sale.id, { reason: 'Cliente no pagó' }, ANA);
    const detail = await cash.cut(session.id);
    expect(detail.cut).toEqual(first.cut);
    expect(detail.annex.entries.map((entry) => [entry.kind, entry.saleId])).toEqual([['anulacion', sale.id]]);
    expect(detail.annex.lines.find((line) => line.methodCode === 'efectivo')).toEqual({ methodCode: 'efectivo', methodName: 'Efectivo', expectedCents: 100_000, deltaCents: -100_000, recalculatedCents: 0 });
  });

  it('CA-T2-6: un movimiento sin motivo o sin importe se rechaza; con la misma clave queda uno solo; sin caja, 409', async () => {
    const { cash, open, requestId } = setup();
    expect(await errorOf(cash.addMovement({ type: 'retiro', amountCents: 100, reason: 'Sin caja' }, CAJA, { requestId: requestId() }))).toBeInstanceOf(CashSessionClosedError);
    await open({});
    const invalid = await errorOf(cash.addMovement({ type: 'retiro', amountCents: 0, reason: '  ' }, CAJA, { requestId: requestId() }));
    expect(Object.keys((invalid as CashValidationError).fields).sort()).toEqual(['amountCents', 'reason']);
    const key = requestId();
    const input = { type: 'pago_propinas', amountCents: 5_000, reason: 'Propinas del turno' };
    const first = await cash.addMovement(input, CAJA, { requestId: key });
    const again = await cash.addMovement(input, CAJA, { requestId: key });
    expect([again.replayed, again.movement.id, (await cash.movements()).length]).toEqual([true, first.movement.id, 1]);
    // El pago de propinas sale del cajón: se resta del esperado en efectivo.
    const { figures } = await cash.cutX();
    expect([figures.tipPayoutsCents, figures.lines.find((line) => line.methodCode === 'efectivo')?.expectedCents]).toEqual([5_000, -5_000]);
  });

  it('CA-T2-13: una sesión abierta a las 22:00 y cerrada a la 01:30 conserva la fecha del negocio de su apertura', async () => {
    const { clock, cash, open, requestId } = setup();
    clock.now = local('2026-12-09', '22:00:00');
    const { session } = await open({});
    clock.now = local('2026-12-10', '01:30:00');
    expect((await cash.state()).staleSince).toBe('2026-12-09');
    await cash.close({ sessionId: session.id, cash: count({}), amounts: { tarjeta: 0, vales: 0 } }, CAJA, { requestId: requestId() });
    const detail = await cash.cut(session.id);
    expect([detail.session.businessDate, detail.session.status]).toEqual(['2026-12-09', 'cerrada']);
  });
});

describe('catálogo de formas de pago (REQ-F-057, RF-T2-1 y PC-12)', () => {
  it('CA-T2-5 (núcleo): una forma nueva se cobra; desactivada ya no, pero sigue en el corte; Efectivo no se desactiva', async () => {
    const { cash, methods, open, sell, combo, requestId } = setup();
    const cheque = await methods.create({ name: 'Cheque', countMode: 'importe' }, ANA);
    expect([cheque.code, cheque.active, cheque.position]).toEqual(['cheque', true, 5]);
    expect(Object.keys(((await errorOf(methods.create({ name: 'CHEQUE', countMode: 'importe' }, ANA))) as CashValidationError).fields)).toEqual(['name']);
    expect(((await errorOf(methods.create({ name: 'Con\u0000control', countMode: 'importe' }, ANA))) as CashValidationError).fields.name).toMatch(/caracteres de control/);
    const { session } = await open({});
    await sell(combo, 1, [{ method: 'cheque', amountCents: 100_000 }]);
    await methods.update('cheque', { active: false, version: cheque.version }, ANA);
    const rejected = await errorOf(sell(combo, 1, [{ method: 'cheque', amountCents: 100_000 }]));
    expect((rejected as SaleValidationError).fields['payments.0.method']).toMatch(/no está activa/);
    expect((await cash.state()).countMethods.map((method) => method.code)).toContain('cheque');
    const { cut } = await cash.close({ sessionId: session.id, cash: count({}), amounts: { tarjeta: 0, vales: 0, cheque: 100_000 } }, CAJA, { requestId: requestId() });
    expect(cut.lines.find((line) => line.methodCode === 'cheque')).toMatchObject({ methodName: 'Cheque', expectedCents: 100_000, differenceCents: 0 });

    const efectivo = (await methods.list()).find((method) => method.code === 'efectivo');
    expect(await errorOf(methods.update('efectivo', { active: false, version: efectivo?.version }, ANA))).toBeInstanceOf(PaymentMethodProtectedError);
    expect(await errorOf(methods.update('efectivo', { countMode: 'importe', version: efectivo?.version }, ANA))).toBeInstanceOf(PaymentMethodProtectedError);
    expect((await methods.history('cheque')).map((change) => [change.action, change.activeBefore, change.activeAfter])).toEqual([
      ['cambiar', true, false],
      ['crear', null, true],
    ]);
  });
});
