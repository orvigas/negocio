import { describe, expect, it } from 'vitest';

import { cashPaths, salesPaths, type CashCutDetailDto, type SaleOptionsResponse } from '@restaurante/contracts';

import { ADMIN, CASHIER, KITCHEN, MANAGER, MOLOTES_EDITOR, call, session, startAdmin, type Session } from '../support/admin.ts';

/**
 * Caja en `/api/v1/admin/caja` (REQ-F-057, PR 2): permisos por rol (CA-T2-9), privacidad del corte ciego en las
 * respuestas del Cajero (DT-T2-17), el catálogo de formas de pago y su efecto en el punto de venta (CA-T2-5), el
 * desglose que suma el total del Z (CA-T2-12) y la lista del Cajero sin totales por forma (CA-T2-15). Las reglas
 * del dominio (una sola caja, idempotencia, concurrencia con el Z) se prueban en `tests/unit` y contra MySQL.
 * El reloj del arnés avanza un día para el resultado del Z del Cajero (PT-7).
 */

let keyCounter = 0;
const nextKey = () => `caja-de-prueba-${String(++keyCounter).padStart(8, '0')}`;
const EMPTY_COUNT = { pieces: {} };
/** Fondo de $1,000 en dos billetes de $500. */
const FLOAT_COUNT = { pieces: { 'billete-50000': 2 } };

/** Todas las claves de un JSON, a cualquier profundidad. */
function keysOf(value: unknown, into = new Set<string>()): Set<string> {
  if (Array.isArray(value)) for (const entry of value) keysOf(entry, into);
  else if (value !== null && typeof value === 'object') {
    for (const [key, entry] of Object.entries(value)) {
      into.add(key);
      keysOf(entry, into);
    }
  }
  return into;
}
/** Lo que el corte ciego oculta a quien cuenta: el esperado, el fondo y las ventas (DT-T2-17). */
const HIDDEN = ['expectedCents', 'floatCents', 'salesCents', 'tipsCents', 'figures', 'breakdown', 'entriesCents', 'withdrawalsCents', 'saleCount'];

async function setup() {
  const harness = await startAdmin({ users: [ADMIN, MOLOTES_EDITOR, MANAGER, KITCHEN, CASHIER] });
  const [admin, editor, manager, kitchen, cashier] = await Promise.all([session(harness.url, ADMIN), session(harness.url, MOLOTES_EDITOR), session(harness.url, MANAGER), session(harness.url, KITCHEN), session(harness.url, CASHIER)]);
  const json = async <T>(res: Response | Promise<Response>): Promise<T> => (await (await res).json()) as T;
  const options = (auth: Session = cashier) => json<SaleOptionsResponse>(call(harness.url, `${salesPaths.options}?negocio=molotes`, auth));
  const unit = (await options()).units.find((entry) => entry.variants === null && entry.priceCents > 0);
  if (!unit) throw new Error('El menú de las pruebas no tiene unidades de Molotes con precio');
  const sell = (auth: Session, payments: { method: string; amountCents: number }[], quantity = 1) =>
    call(harness.url, salesPaths.sales, auth, { method: 'POST', body: { business: 'molotes', lines: [{ unitKey: unit.key, quantity }], payments, expectedTotalCents: unit.priceCents * quantity }, headers: { 'Idempotency-Key': nextKey() } });
  // El fondo sugerido inicial es $0: abrir con $1,000 pide la nota.
  const open = (auth: Session, count: unknown = FLOAT_COUNT) => call(harness.url, cashPaths.openings, auth, { method: 'POST', body: { count, note: 'Fondo de la prueba' }, headers: { 'Idempotency-Key': nextKey() } });
  const close = (auth: Session, sessionId: number, body: Record<string, unknown> = {}) =>
    call(harness.url, cashPaths.cuts, auth, { method: 'POST', body: { sessionId, cash: EMPTY_COUNT, ...body }, headers: { 'Idempotency-Key': nextKey() } });
  return { ...harness, admin, editor, manager, kitchen, cashier, json, options, unit, sell, open, close };
}

describe('permisos de la caja por rol (REQ-F-057, CA-T2-9)', () => {
  it('el Cajero solo opera (estado, apertura, movimientos y Z); Administrador y Gerente, todo; Editor y Cocina, nada', async () => {
    const { url, admin, editor, manager, kitchen, cashier } = await setup();
    const status = async (auth: Session, path: string, init: Parameters<typeof call>[3] = {}) => (await call(url, path, auth, init)).status;
    // Sin caja abierta: el corte X es un 409 y un cuerpo vacío en las escrituras, un 422 (o 400 sin clave de envío).
    const matrix = async (auth: Session) => [
      await status(auth, cashPaths.state),
      await status(auth, cashPaths.movements),
      await status(auth, cashPaths.openings, { method: 'POST', body: {}, headers: { 'Idempotency-Key': nextKey() } }),
      await status(auth, cashPaths.movements, { method: 'POST', body: {}, headers: { 'Idempotency-Key': nextKey() } }),
      await status(auth, cashPaths.cuts, { method: 'POST', body: {}, headers: { 'Idempotency-Key': nextKey() } }),
      await status(auth, cashPaths.cutX),
      await status(auth, cashPaths.cuts),
      await status(auth, cashPaths.cut(999)),
      await status(auth, cashPaths.outOfCut),
      await status(auth, cashPaths.methods),
      await status(auth, cashPaths.methods, { method: 'POST', body: {} }),
      await status(auth, cashPaths.method('tarjeta'), { method: 'PATCH', body: {} }),
      await status(auth, cashPaths.methodHistory('tarjeta')),
      await status(auth, cashPaths.float),
      await status(auth, cashPaths.float, { method: 'PUT', body: {} }),
    ];
    expect(await matrix(admin)).toEqual([200, 200, 422, 422, 422, 409, 200, 404, 200, 200, 422, 422, 200, 200, 422]);
    expect(await matrix(manager)).toEqual([200, 200, 422, 422, 422, 409, 200, 404, 200, 200, 422, 422, 200, 200, 422]);
    expect(await matrix(cashier)).toEqual([200, 200, 422, 422, 422, 403, 403, 404, 403, 403, 403, 403, 403, 403, 403]);
    expect(await matrix(editor)).toEqual(Array.from({ length: 15 }, () => 403));
    expect(await matrix(kitchen)).toEqual(Array.from({ length: 15 }, () => 403));
  });

  it('sin sesión 401; sin token CSRF ninguna escritura de la caja se aplica, y un campo de más es un 422', async () => {
    const { url, json, manager, cashier, open } = await setup();
    expect((await call(url, cashPaths.state, null)).status).toBe(401);
    const noCsrf = await call(url, cashPaths.openings, cashier, { method: 'POST', body: { count: FLOAT_COUNT }, csrf: null, headers: { 'Idempotency-Key': nextKey() } });
    expect([noCsrf.status, (await json<{ error: { code: string } }>(noCsrf)).error.code]).toEqual([403, 'CSRF_INVALID']);
    const noCsrfFloat = await call(url, cashPaths.float, manager, { method: 'PUT', body: { amountCents: 5, version: 1 }, csrf: null });
    expect(noCsrfFloat.status).toBe(403);
    expect((await json<{ session: unknown }>(call(url, cashPaths.state, manager))).session).toBeNull();
    // Validación cerrada: ni en la raíz ni dentro del conteo se aceptan campos de más.
    const inCount = await open(cashier, { ...FLOAT_COUNT, expectedCents: 1 });
    expect([inCount.status, Object.keys((await json<{ error: { fields: Record<string, string> } }>(inCount)).error.fields)]).toEqual([422, ['count.expectedCents']]);
    const extra = await call(url, cashPaths.openings, cashier, { method: 'POST', body: { count: FLOAT_COUNT, note: 'Fondo de la prueba', floatCents: 1 }, headers: { 'Idempotency-Key': nextKey() } });
    expect([extra.status, Object.keys((await json<{ error: { fields: Record<string, string> } }>(extra)).error.fields)]).toEqual([422, ['floatCents']]);
    expect((await json<{ session: unknown }>(call(url, cashPaths.state, manager))).session).toBeNull();
  });
});

describe('caja obligatoria para vender (REQ-F-057, CA-T2-3 y PT-2)', () => {
  it('con la caja cerrada la venta da 409 sin registrarse; la captura diferida del Gerente queda «Fuera de corte»; abierta, la venta entra en la caja', async () => {
    const { url, json, manager, cashier, unit, sell, open } = await setup();
    const closed = await sell(cashier, [{ method: 'efectivo', amountCents: unit.priceCents }]);
    expect([closed.status, (await json<{ error: { code: string } }>(closed)).error.code]).toEqual([409, 'CASH_SESSION_CLOSED']);
    expect((await json<{ sales: unknown[] }>(call(url, salesPaths.sales, manager))).sales).toEqual([]);

    const late = await call(url, salesPaths.sales, manager, {
      method: 'POST',
      body: { business: 'molotes', lines: [{ unitKey: unit.key, quantity: 1 }], payments: [{ method: 'efectivo', amountCents: unit.priceCents }], expectedTotalCents: unit.priceCents, soldAt: '2026-10-25T13:00', lateNote: 'Sin red el domingo' },
      headers: { 'Idempotency-Key': nextKey() },
    });
    expect(late.status).toBe(201);
    expect((await json<{ sale: { cashAssignment: string | null } }>(late)).sale.cashAssignment).toBe('fuera_de_corte');
    expect((await json<{ sales: unknown[] }>(call(url, cashPaths.outOfCut, manager))).sales).toHaveLength(1);

    expect((await open(cashier)).status).toBe(201);
    const sold = await sell(cashier, [{ method: 'efectivo', amountCents: unit.priceCents }]);
    expect(sold.status).toBe(201);
    expect((await json<{ sale: { cashAssignment: string | null } }>(sold)).sale.cashAssignment).toBe('sesion');
  });
});

describe('privacidad del corte ciego (REQ-F-057, DT-T2-17 y PT-7)', () => {
  it('el Cajero nunca recibe lo esperado: ni al abrir, ni en el estado, ni al confirmar el Z, ni al ver su resultado', async () => {
    const { url, json, manager, cashier, unit, sell, open, close, clock } = await setup();
    const opened = await open(cashier);
    expect(opened.status).toBe(201);
    const openBody = await json<{ session: { id: number } }>(opened);
    expect((await sell(cashier, [{ method: 'efectivo', amountCents: unit.priceCents }])).status).toBe(201);

    const cashierState = await json<Record<string, unknown>>(call(url, cashPaths.state, cashier));
    const managerState = await json<{ view: string; session: { floatCents: number } }>(call(url, cashPaths.state, manager));
    expect(cashierState.view).toBe('operador');
    expect(managerState).toMatchObject({ view: 'gestion', session: { floatCents: 100_000 } });

    const closed = await close(cashier, openBody.session.id, { cash: { pieces: { 'billete-50000': 2 } }, amounts: { tarjeta: 0, vales: 0 } });
    expect(closed.status).toBe(201);
    const closeBody = await json<{ result: { lines: { methodCode: string; countedCents: number; differenceCents: number }[] } }>(closed);
    // Solo las formas que se cuentan, con lo contado y la diferencia (la venta en efectivo se ve como sobrante o faltante, no como esperado).
    expect(closeBody.result.lines.map((line) => line.methodCode)).toEqual(['efectivo', 'tarjeta', 'vales']);
    const ownResult = await json<{ view: string }>(call(url, cashPaths.cut(openBody.session.id), cashier));
    expect(ownResult.view).toBe('resultado');

    for (const [what, body] of [
      ['apertura', openBody],
      ['estado', cashierState],
      ['Z', closeBody],
      ['resultado', ownResult],
    ] as const) {
      const keys = keysOf(body);
      expect(HIDDEN.filter((key) => keys.has(key)), what).toEqual([]);
    }

    // Gerente: el detalle completo del mismo Z, con lo esperado.
    const detail = await json<{ view: string; detail: CashCutDetailDto }>(call(url, cashPaths.cut(openBody.session.id), manager));
    expect(detail.view).toBe('detalle');
    expect(detail.detail.cut.lines.find((line) => line.methodCode === 'efectivo')?.expectedCents).toBe(100_000 + unit.priceCents);

    // PT-7: pasado el día del negocio del cierre, el Cajero ya no ve ni su propio resultado; el Gerente, sí.
    // Las sesiones caducan con el reloj: se vuelve a entrar.
    clock.now = new Date(clock.now.getTime() + 24 * 60 * 60 * 1000);
    const [nextCashier, nextManager] = [await session(url, CASHIER), await session(url, MANAGER)];
    expect((await call(url, cashPaths.cut(openBody.session.id), nextCashier)).status).toBe(403);
    expect((await call(url, cashPaths.cut(openBody.session.id), nextManager)).status).toBe(200);
  });

  it('el Cajero no ve el Z que confirmó otra persona', async () => {
    const { url, manager, cashier, open, close, json } = await setup();
    const { session: opened } = await json<{ session: { id: number } }>(open(cashier));
    expect((await close(manager, opened.id, { amounts: { tarjeta: 0, vales: 0 } })).status).toBe(201);
    expect((await call(url, cashPaths.cut(opened.id), cashier)).status).toBe(403);
    expect((await call(url, cashPaths.cut(opened.id), manager)).status).toBe(200);
  });
});

describe('catálogo de formas de pago (REQ-F-057, CA-T2-5)', () => {
  it('una forma nueva aparece en el punto de venta y en las ventas con su nombre; desactivada, desaparece; Efectivo no se desactiva', async () => {
    const { url, json, manager, cashier, options, sell, unit, open } = await setup();
    expect((await open(cashier)).status).toBe(201);
    const created = await call(url, cashPaths.methods, manager, { method: 'POST', body: { name: 'Monedero electrónico', countMode: 'importe' } });
    expect(created.status).toBe(201);
    const { method } = await json<{ method: { code: string; version: number } }>(created);
    expect((await options()).paymentMethods.map((entry) => entry.name)).toEqual(['Efectivo', 'Tarjeta', 'Transferencia', 'Vales', 'Monedero electrónico']);

    const sold = await sell(cashier, [{ method: method.code, amountCents: unit.priceCents }]);
    expect(sold.status).toBe(201);
    const { sale } = await json<{ sale: { payments: { method: string; name: string }[] } }>(sold);
    expect(sale.payments).toEqual([{ method: method.code, name: 'Monedero electrónico', amountCents: unit.priceCents }]);

    const off = await call(url, cashPaths.method(method.code), manager, { method: 'PATCH', body: { active: false, version: method.version } });
    expect(off.status).toBe(200);
    expect((await options()).paymentMethods.map((entry) => entry.code)).not.toContain(method.code);
    expect((await sell(cashier, [{ method: method.code, amountCents: unit.priceCents }])).status).toBe(422);

    const cash = (await json<{ methods: { code: string; version: number }[] }>(call(url, cashPaths.methods, manager))).methods.find((entry) => entry.code === 'efectivo');
    const protectedRes = await call(url, cashPaths.method('efectivo'), manager, { method: 'PATCH', body: { active: false, version: cash?.version } });
    expect([protectedRes.status, (await json<{ error: { code: string } }>(protectedRes)).error.code]).toEqual([409, 'PAYMENT_METHOD_PROTECTED']);
    expect((await options()).paymentMethods.map((entry) => entry.code)).toContain('efectivo');

    const history = await json<{ changes: { action: string }[] }>(call(url, cashPaths.methodHistory(method.code), manager));
    expect(history.changes.map((change) => change.action)).toEqual(['cambiar', 'crear']);
  });
});

describe('desglose del Z y lista del Cajero (REQ-F-057, CA-T2-12 y CA-T2-15)', () => {
  it('el desglose por negocio, cajero y forma suma el total del corte; la lista del Cajero no trae totales por forma', async () => {
    const { url, json, admin, manager, cashier, unit, sell, open, close } = await setup();
    const { session: opened } = await json<{ session: { id: number } }>(open(manager));
    expect((await sell(cashier, [{ method: 'efectivo', amountCents: unit.priceCents }])).status).toBe(201);
    expect((await sell(cashier, [{ method: 'tarjeta', amountCents: unit.priceCents * 2 }], 2)).status).toBe(201);
    expect((await sell(admin, [{ method: 'efectivo', amountCents: unit.priceCents }, { method: 'vales', amountCents: unit.priceCents }], 2)).status).toBe(201);

    const list = await json<Record<string, unknown> & { sales: { payments: { name: string }[] }[] }>(call(url, salesPaths.sales, cashier));
    expect(Object.keys(list).sort()).toEqual(['anyDate', 'costsVisible', 'date', 'page', 'sales', 'today'].sort());
    expect(list.sales.flatMap((sale) => sale.payments.map((payment) => payment.name)).sort()).toEqual(['Efectivo', 'Efectivo', 'Tarjeta', 'Vales']);

    expect((await close(manager, opened.id, { amounts: { tarjeta: 0, vales: 0 } })).status).toBe(201);
    const { detail } = await json<{ detail: CashCutDetailDto }>(call(url, cashPaths.cut(opened.id), manager));
    const sum = (values: number[]) => values.reduce((total, value) => total + value, 0);
    expect(sum(detail.cut.breakdown.map((entry) => entry.salesCents))).toBe(sum(detail.cut.lines.map((line) => line.salesCents)));
    expect(sum(detail.cut.lines.map((line) => line.salesCents))).toBe(unit.priceCents * 5);
    expect(new Set(detail.cut.breakdown.map((entry) => entry.author))).toEqual(new Set(['Caro Cajera', 'Ana Admin']));
    expect(detail.cut.saleCount).toBe(3);
  });
});
