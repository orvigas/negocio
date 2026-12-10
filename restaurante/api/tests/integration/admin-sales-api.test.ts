import { describe, expect, it } from 'vitest';

import { cashPaths, salesPaths, type SaleOptionsResponse } from '@restaurante/contracts';

import { ADMIN, CASHIER, KITCHEN, MANAGER, MOLOTES_EDITOR, call, session, startAdmin, type Session } from '../support/admin.ts';

/**
 * Ventas en `/api/v1/admin/ventas` (REQ-F-056, PR 2): permisos por rol (CA-18), sesión y CSRF en las escrituras
 * (CA-19), el Cajero sin costos y solo el día, el doble envío y los 409. Las reglas del descuento se prueban en
 * `tests/unit/sales.test.ts`. Datos ficticios; el menú es el de las pruebas.
 */

const KEY = (n: number) => `envio-de-prueba-${String(n).padStart(6, '0')}`;
let keyCounter = 0;
const nextKey = () => KEY(++keyCounter);

async function setup() {
  const harness = await startAdmin({ users: [ADMIN, MOLOTES_EDITOR, MANAGER, KITCHEN, CASHIER] });
  const [admin, editor, manager, kitchen, cashier] = await Promise.all([session(harness.url, ADMIN), session(harness.url, MOLOTES_EDITOR), session(harness.url, MANAGER), session(harness.url, KITCHEN), session(harness.url, CASHIER)]);
  // Sin la caja abierta no se vende (REQ-F-057, PT-2): se abre con el fondo sugerido inicial de $0.
  const opened = await call(harness.url, cashPaths.openings, cashier, { method: 'POST', body: { count: { pieces: {} } }, headers: { 'Idempotency-Key': nextKey() } });
  if (opened.status !== 201) throw new Error(`No se abrió la caja: ${opened.status}`);
  const optionsRes = await call(harness.url, `${salesPaths.options}?negocio=molotes`, cashier);
  const options = (await optionsRes.json()) as SaleOptionsResponse;
  const unit = options.units.find((entry) => entry.variants === null && entry.priceCents > 0);
  if (!unit) throw new Error('El menú de las pruebas no tiene unidades de Molotes con precio');
  const saleBody = (quantity = 1) => ({ business: 'molotes', lines: [{ unitKey: unit.key, quantity }], payments: [{ method: 'efectivo', amountCents: unit.priceCents * quantity }], expectedTotalCents: unit.priceCents * quantity });
  const sell = (auth: Session, body: unknown = saleBody(), key = nextKey()) => call(harness.url, salesPaths.sales, auth, { method: 'POST', body, headers: { 'Idempotency-Key': key } });
  return { ...harness, admin, editor, manager, kitchen, cashier, unit, saleBody, sell };
}

describe('permisos de ventas por rol (REQ-F-056, CA-18 y CA-19)', () => {
  it('el Cajero vende y consulta el día; Administrador y Gerente, todo; Editor y Cocina, nada', async () => {
    const { url, admin, editor, manager, kitchen, cashier, unit, saleBody, sell } = await setup();
    const sold = await sell(cashier);
    expect(sold.status).toBe(201);
    const { sale } = (await sold.json()) as { sale: { id: number } };
    const status = async (auth: Session, path: string, init: Parameters<typeof call>[3] = {}) => (await call(url, path, auth, init)).status;
    const matrix = async (auth: Session) => [
      await status(auth, `${salesPaths.options}?negocio=molotes`),
      await status(auth, salesPaths.sales),
      await status(auth, `${salesPaths.sales}?fecha=2026-10-01`),
      await status(auth, salesPaths.sale(sale.id)),
      await status(auth, salesPaths.pending),
      await status(auth, salesPaths.links),
      await status(auth, salesPaths.linkItems),
      await status(auth, salesPaths.cancel(sale.id), { method: 'POST', body: {} }),
      await status(auth, salesPaths.preview, { method: 'POST', body: { business: 'molotes', lines: [{ unitKey: unit.key, quantity: 1 }] } }),
      await status(auth, salesPaths.linkHistory(unit.key)),
      await status(auth, salesPaths.link(unit.key), { method: 'PUT', body: {} }),
      await status(auth, salesPaths.link(unit.key), { method: 'DELETE' }),
      await status(auth, salesPaths.sales, { method: 'POST', body: saleBody(), headers: { 'Idempotency-Key': nextKey() } }),
    ];
    // Con el permiso concedido, un cuerpo vacío es un 422 (anulación sin motivo, enlace sin artículo ni versión).
    expect(await matrix(admin)).toEqual([200, 200, 200, 200, 200, 200, 200, 422, 200, 200, 422, 422, 201]);
    expect(await matrix(manager)).toEqual([200, 200, 200, 200, 200, 200, 200, 422, 200, 200, 422, 422, 201]);
    expect(await matrix(cashier)).toEqual([200, 200, 403, 200, 403, 403, 403, 403, 200, 403, 403, 403, 201]);
    expect(await matrix(editor)).toEqual([403, 403, 403, 403, 403, 403, 403, 403, 403, 403, 403, 403, 403]);
    expect(await matrix(kitchen)).toEqual([403, 403, 403, 403, 403, 403, 403, 403, 403, 403, 403, 403, 403]);
    // El Cajero sigue sin inventario ni usuarios.
    expect(await status(cashier, '/api/v1/admin/inventario/articulos')).toBe(403);
    expect(await status(cashier, '/api/v1/admin/usuarios')).toBe(403);
    expect(await status(cashier, '/api/v1/admin/molotes/productos')).toBe(403);
  });

  it('sin sesión 401; sin token CSRF, ninguna escritura de ventas se aplica', async () => {
    const { url, manager, cashier, editor, unit, saleBody, sell } = await setup();
    expect((await call(url, salesPaths.sales, null)).status).toBe(401);
    const noCsrf = { csrf: null, headers: { 'Idempotency-Key': nextKey() } };
    const writes: [string, string, unknown][] = [
      ['POST', salesPaths.sales, saleBody()],
      ['POST', salesPaths.preview, { business: 'molotes', lines: [{ unitKey: unit.key, quantity: 1 }] }],
      ['PUT', salesPaths.link(unit.key), { itemId: 1, quantity: '1' }],
      ['DELETE', `${salesPaths.link(unit.key)}?version=1`, undefined],
    ];
    for (const [method, path, body] of writes) {
      const res = await call(url, path, method === 'POST' && path === salesPaths.sales ? cashier : manager, { method, body, ...noCsrf });
      expect([path, res.status, ((await res.json()) as { error: { code: string } }).error.code]).toEqual([path, 403, 'CSRF_INVALID']);
    }
    // Sin el permiso, el rechazo es por el rol antes que por el token (orden de access.sales).
    const notTheirs: [Session, string, string, unknown][] = [
      [editor, 'POST', salesPaths.sales, saleBody()],
      [cashier, 'PUT', salesPaths.link(unit.key), { itemId: 1, quantity: '1' }],
    ];
    for (const [auth, method, path, body] of notTheirs) {
      const res = await call(url, path, auth, { method, body, ...noCsrf });
      expect([path, res.status, ((await res.json()) as { error: { code: string } }).error.code]).toEqual([path, 403, 'FORBIDDEN_ROLE']);
    }
    const sold = await sell(cashier);
    const { sale } = (await sold.json()) as { sale: { id: number } };
    const cancel = await call(url, salesPaths.cancel(sale.id), manager, { method: 'POST', body: { reason: 'Prueba' }, csrf: null });
    expect(cancel.status).toBe(403);
    const list = (await (await call(url, salesPaths.sales, manager)).json()) as { sales: { id: number; status: string }[] };
    expect(list.sales.map((entry) => [entry.id, entry.status])).toEqual([[sale.id, 'vigente']]);
  });
});

describe('venta, reenvío, costos y anulación (REQ-F-056, RF-6, RF-8 y R-1)', () => {
  it('el Cajero registra una venta sin costos; el reenvío devuelve la misma; otra fecha y la captura diferida le dan 403', async () => {
    const { url, manager, cashier, saleBody, sell } = await setup();
    const key = nextKey();
    const first = await sell(cashier, saleBody(2), key);
    expect(first.status).toBe(201);
    const body = (await first.json()) as { costsVisible: boolean; replayed: boolean; sale: Record<string, unknown> & { id: number; folio: number; lines: Record<string, unknown>[] } };
    expect([body.costsVisible, body.replayed, 'costTotal' in body.sale, 'costValue' in (body.sale.lines[0] ?? {})]).toEqual([false, false, false, false]);
    const preview = await call(url, salesPaths.preview, cashier, { method: 'POST', body: { business: 'molotes', lines: [{ unitKey: saleBody().lines[0]?.unitKey, quantity: 1 }] } });
    const previewText = await preview.text();
    expect([preview.status, (JSON.parse(previewText) as { costsVisible: boolean }).costsVisible]).toEqual([200, false]);
    expect(previewText).not.toMatch(/"(outflows|costTotal|costValue|unitCost|missing)"/);
    const again = await sell(cashier, saleBody(2), key);
    expect([again.status, ((await again.json()) as { sale: { id: number } }).sale.id]).toEqual([200, body.sale.id]);
    const reused = await sell(cashier, saleBody(3), key);
    expect([reused.status, ((await reused.json()) as { error: { code: string } }).error.code]).toEqual([409, 'IDEMPOTENCY_KEY_REUSED']);
    expect((await sell(cashier, saleBody(), '')).status).toBe(422);
    expect((await sell(cashier, { ...saleBody(), soldAt: '2026-10-25T13:00', lateNote: 'Sin red' })).status).toBe(403);

    const late = await sell(manager, { ...saleBody(), soldAt: '2026-10-25T13:00', lateNote: 'Sin red el domingo' });
    expect(late.status).toBe(201);
    const lateSale = ((await late.json()) as { costsVisible: boolean; sale: { id: number; businessDate: string; costTotal: string } }).sale;
    expect([lateSale.businessDate, typeof lateSale.costTotal]).toEqual(['2026-10-25', 'string']);
    expect((await call(url, salesPaths.sale(lateSale.id), cashier)).status).toBe(403);
    const today = (await (await call(url, salesPaths.sales, cashier)).json()) as { anyDate: boolean; date: string; sales: { id: number }[] };
    expect([today.anyDate, today.date, today.sales.map((sale) => sale.id)]).toEqual([false, '2026-10-26', [body.sale.id]]);
  });

  it('un precio que cambió da 409 con el total vigente; la anulación pide motivo y no se repite', async () => {
    const { url, manager, cashier, unit, saleBody, sell } = await setup();
    const changed = await sell(cashier, { ...saleBody(), payments: [{ method: 'efectivo', amountCents: unit.priceCents + 100 }], expectedTotalCents: unit.priceCents + 100 });
    expect([changed.status, ((await changed.json()) as { error: { code: string; totalCents: number } }).error]).toEqual([409, expect.objectContaining({ code: 'SALE_PRICE_CHANGED', totalCents: unit.priceCents })]);
    const { sale } = (await (await sell(cashier)).json()) as { sale: { id: number; folio: number } };
    const cancelled = await call(url, salesPaths.cancel(sale.id), manager, { method: 'POST', body: { reason: 'Captura duplicada' } });
    const detail = (await cancelled.json()) as { sale: { status: string; folio: number; cancelReason: string; cancelledBy: string } };
    expect([cancelled.status, detail.sale.status, detail.sale.folio, detail.sale.cancelReason, detail.sale.cancelledBy]).toEqual([200, 'anulada', sale.folio, 'Captura duplicada', 'Gema Gerente']);
    const again = await call(url, salesPaths.cancel(sale.id), manager, { method: 'POST', body: { reason: 'Otra vez' } });
    expect([again.status, ((await again.json()) as { error: { code: string } }).error.code]).toEqual([409, 'SALE_ALREADY_CANCELLED']);
    expect((await call(url, salesPaths.cancel(999), manager, { method: 'POST', body: { reason: 'x' } })).status).toBe(404);
  });

  it('enlaces: alta, conflicto de versión, historial con antes y después, y baja', async () => {
    const { url, manager, unit, inventory } = await setup();
    const category = await inventory.createCategory({ name: 'Platillos' }, { id: 3, name: 'Gema Gerente' });
    const item = await inventory.createItem({ type: 'compuesto', categoryId: category.id, name: 'Molote ficticio', baseUnit: 'pza' }, { id: 3, name: 'Gema Gerente' });
    const items = (await (await call(url, salesPaths.linkItems, manager)).json()) as { items: { id: number }[] };
    expect(items.items.map((entry) => entry.id)).toEqual([item.id]);
    const created = await call(url, salesPaths.link(unit.key), manager, { method: 'PUT', body: { itemId: item.id, quantity: '1' } });
    const link = ((await created.json()) as { link: { version: number; quantity: string } }).link;
    expect([created.status, link.version, link.quantity]).toEqual([200, 1, '1.000']);
    const stale = await call(url, salesPaths.link(unit.key), manager, { method: 'PUT', body: { itemId: item.id, quantity: '3' } });
    expect([stale.status, ((await stale.json()) as { error: { code: string; linkVersion: number } }).error]).toEqual([409, expect.objectContaining({ code: 'SALE_LINK_VERSION_CONFLICT', linkVersion: 1 })]);
    expect((await call(url, salesPaths.link(unit.key), manager, { method: 'PUT', body: { itemId: item.id, quantity: '3', version: 1 } })).status).toBe(200);
    expect((await call(url, `${salesPaths.link(unit.key)}?version=2`, manager, { method: 'DELETE' })).status).toBe(204);
    const history = (await (await call(url, salesPaths.linkHistory(unit.key), manager)).json()) as { changes: { action: string; quantityBefore: string | null; quantityAfter: string | null; author: string }[] };
    expect(history.changes.map((change) => [change.action, change.quantityBefore, change.quantityAfter, change.author])).toEqual([
      ['quitar', '3.000', null, 'Gema Gerente'],
      ['cambiar', '1.000', '3.000', 'Gema Gerente'],
      ['crear', null, '1.000', 'Gema Gerente'],
    ]);
    expect((await call(url, salesPaths.link('p999999:pieza'), manager, { method: 'PUT', body: { itemId: item.id, quantity: '1' } })).status).toBe(404);
  });
});
