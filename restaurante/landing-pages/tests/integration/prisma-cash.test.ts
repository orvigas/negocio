import { afterEach, describe, expect, it } from 'vitest';

import {
  CashClosedDuringSaleError,
  CashSessionClosedError,
  CashSessionOpenError,
  createCashRepository,
  createPaymentMethodRepository,
  createSaleRepository,
  unitKeyOf,
} from '@restaurante/core/sales';
import { createPrismaSalesStore } from '@restaurante/db/prisma-sales-store';

import { makeDatabase, type TestDatabase } from '../support/database.ts';

/**
 * Caja sobre MySQL 8.4 real (REQ-F-057): solo lo que depende de la base. Dos aperturas simultáneas dejan una sola
 * sesión (CA-T2-1); ventas simultáneas con la confirmación del Z quedan en la sesión o se rechazan, nunca en dos ni
 * en ninguna, con el folio sin huecos (CA-T2-10); y una forma de pago del catálogo se lee como se guardó. Las
 * reglas del corte se prueban con los stores en memoria (`api/tests/unit/cash.test.ts`).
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
  const sales = createSaleRepository({ store, timeZone: TZ, cashRequired: true });
  const cash = createCashRepository({ store, timeZone: TZ });
  const methods = createPaymentMethodRepository({ store });
  const agua = await prisma.product.create({ data: { business: 'molotes', category: 'bebida', slug: 'agua', name: 'Agua', priceCents: 2500, position: 1, updatedAt: new Date() } });
  const sell = (requestId: string, method = 'efectivo') =>
    sales.create({ business: 'molotes', lines: [{ unitKey: unitKeyOf(agua.id), quantity: 1 }], payments: [{ method, amountCents: 2500 }], expectedTotalCents: 2500 }, { id: carlos.id, name: carlos.displayName }, { requestId, canManage: false });
  return { prisma, sales, cash, methods, sell, carlos: { id: carlos.id, name: carlos.displayName }, luz: { id: luz.id, name: luz.displayName } };
}

describe('caja en MySQL (REQ-F-057)', () => {
  it('CA-T2-1: dos aperturas simultáneas dejan una sola sesión abierta', async () => {
    const { prisma, cash, carlos, luz } = await setup();
    const results = await Promise.allSettled([
      cash.open({ count: { pieces: {} } }, carlos, { requestId: 'apertura-carlos-0001' }),
      cash.open({ count: { pieces: {} } }, luz, { requestId: 'apertura-luz-000001' }),
    ]);
    expect(results.filter((result) => result.status === 'fulfilled')).toHaveLength(1);
    const rejected = results.filter((result) => result.status === 'rejected');
    expect(rejected.map((result) => result.reason)).toEqual([expect.any(CashSessionOpenError)]);
    expect(await prisma.cashSession.count()).toBe(1);
  });

  it('CA-T2-10: ventas simultáneas con el Z quedan en la sesión o se rechazan, y el folio sigue sin huecos', async () => {
    const { prisma, cash, sell, carlos } = await setup();
    const { session } = await cash.open({ count: { pieces: {} } }, carlos, { requestId: 'apertura-carlos-0002' });
    await sell('venta-previa-000001');
    const results = await Promise.allSettled([
      ...Array.from({ length: 6 }, (_, index) => sell(`venta-carrera-${String(index).padStart(4, '0')}`)),
      cash.close({ sessionId: session.id, cash: { pieces: {} }, amounts: { tarjeta: 0, vales: 0 } }, carlos, { requestId: 'corte-carlos-000001' }),
      ...Array.from({ length: 6 }, (_, index) => sell(`venta-carrera-${String(index + 6).padStart(4, '0')}`)),
    ]);
    const close = results[6];
    if (close?.status !== 'fulfilled' || !('cut' in close.value)) throw new Error('El Z no se confirmó');
    const sold = results.flatMap((result) => (result.status === 'fulfilled' && 'sale' in result.value ? [result.value.sale] : []));
    const rejected = results.flatMap((result) => (result.status === 'rejected' ? [result.reason as unknown] : []));
    expect(rejected.every((reason) => reason instanceof CashClosedDuringSaleError || reason instanceof CashSessionClosedError)).toBe(true);
    expect(sold.length + rejected.length).toBe(12);
    expect(sold.every((sale) => sale.cashSessionId === session.id && sale.cashAssignment === 'sesion')).toBe(true);
    // Lo que el Z contó es exactamente lo que quedó en la sesión: ninguna venta en dos sesiones ni en ninguna.
    const rows = await prisma.sale.findMany({ orderBy: { folio: 'asc' }, select: { folio: true, cashSessionId: true } });
    expect(rows.every((row) => row.cashSessionId === session.id)).toBe(true);
    expect(close.value.cut.saleCount).toBe(rows.length);
    expect(close.value.cut.lines.find((line) => line.methodCode === 'efectivo')?.expectedCents).toBe(rows.length * 2500);
    expect(rows.map((row) => row.folio)).toEqual(Array.from({ length: rows.length }, (_, index) => index + 1));
    expect((await cash.cut(session.id)).cut).toEqual(close.value.cut);
  });

  it('CA-T2-8 y CA-T2-1: envíos simultáneos del Z con la misma clave devuelven el mismo Z, y después se vuelve a abrir', async () => {
    const { prisma, cash, sell, carlos, luz } = await setup();
    const { session } = await cash.open({ count: { pieces: {} } }, carlos, { requestId: 'apertura-carlos-0004' });
    await sell('venta-previa-000002');
    const input = { sessionId: session.id, cash: { pieces: { 'moneda-500': 5 } }, amounts: { tarjeta: 0, vales: 0 } };
    const results = await Promise.all(Array.from({ length: 3 }, () => cash.close(input, carlos, { requestId: 'corte-doble-clic-01' })));
    expect(results.map((result) => result.replayed).sort()).toEqual([false, true, true]);
    expect(results.map((result) => result.cut)).toEqual(Array.from({ length: 3 }, () => results[0]?.cut));
    expect(await prisma.cashCut.count()).toBe(1);
    // El cierre libera la única sesión abierta: la caja se vuelve a abrir.
    const reopened = await cash.open({ count: { pieces: {} } }, luz, { requestId: 'apertura-luz-000002' });
    expect([reopened.replayed, reopened.session.status, (await cash.state()).session?.id]).toEqual([false, 'abierta', reopened.session.id]);
  });

  it('RT-1: una forma del catálogo (Vales o una nueva) se guarda y se lee tal cual, nunca como Efectivo', async () => {
    const { cash, methods, sales, sell, carlos } = await setup();
    await cash.open({ count: { pieces: {} } }, carlos, { requestId: 'apertura-carlos-0003' });
    const cheque = await methods.create({ name: 'Cheque', countMode: 'importe' }, carlos);
    const vales = await sell('venta-vales-000001', 'vales');
    const nueva = await sell('venta-cheque-00001', cheque.code);
    expect([(await sales.get(vales.sale.id)).payments, (await sales.get(nueva.sale.id)).payments]).toEqual([[{ method: 'vales', amountCents: 2500 }], [{ method: 'cheque', amountCents: 2500 }]]);
  });
});
