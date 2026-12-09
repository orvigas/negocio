import { join } from 'node:path';

import { JSDOM } from 'jsdom';
import { afterEach, describe, expect, it } from 'vitest';

import { businessDate, createInventoryRepository, createKardexRepository } from '@restaurante/core/inventory';
import { createSaleRepository } from '@restaurante/core/sales';
import { createPrismaInventoryStore } from '@restaurante/db/prisma-inventory-store';
import { createPrismaSalesStore } from '@restaurante/db/prisma-sales-store';

import { ADMIN_ENV, ADMIN_PASSWORD, ADMIN_USER } from '../support/admin.ts';
import { makeDatabase } from '../support/database.ts';
import { freePorts, startServer } from '../support/process.ts';
import { databaseUrl } from '../support/test-database-config.ts';

/**
 * Ventas de extremo a extremo con los procesos reales (REQ-F-056, PR 2): la API contra MySQL e
 * inventory-manager, sin JavaScript. El administrador da de alta un Cajero desde «Usuarios» y enlaza una
 * unidad del menú con una Reventa desde «Ventas → Enlaces»; una venta del Cajero (el punto de venta llega en
 * el PR 3: aquí se registra con el repositorio, como haría la API) descuenta la existencia; el Cajero la ve
 * en su lista sin costos y no puede anularla; el administrador la anula y la existencia vuelve.
 */

const API_ENTRY = join('..', 'api', 'src', 'server.ts');
const INVENTORY_ENTRY = join('..', 'inventory-manager', 'src', 'server.ts');
const CARO_PASSWORD = 'contraseña-de-caro-056';
const TIME_ZONE = 'America/Mexico_City';

const cleanups: (() => Promise<unknown>)[] = [];
afterEach(async () => {
  while (cleanups.length > 0) await cleanups.pop()?.();
});

async function startStack() {
  const database = await makeDatabase();
  cleanups.push(database.cleanup);
  const [apiPort, inventoryPort] = (await freePorts(2)) as [number, number];
  const api = await startServer({ ...ADMIN_ENV, DATABASE_URL: databaseUrl(database.config), PORT: String(apiPort), INTERNAL_NOTIFY_TOKEN: undefined }, 60_000, { args: [API_ENTRY] });
  cleanups.push(() => api.stop());
  expect(api.started, api.output().stderr).toBe(true);
  const inventory = await startServer({ NODE_ENV: 'development', PORT: String(inventoryPort), API_INTERNAL_URL: `http://127.0.0.1:${apiPort}` }, 60_000, { args: [INVENTORY_ENTRY] });
  cleanups.push(() => inventory.stop());
  expect(inventory.started, inventory.output().stderr).toBe(true);
  return { database, adminUrl: `http://127.0.0.1:${inventoryPort}` };
}

/** Navegador mínimo: cookies, Origin y Sec-Fetch-Site del mismo origen; sin seguir redirecciones. */
function browser(base: string) {
  const cookies = new Map<string, string>();
  const remember = (res: Response) => {
    for (const line of res.headers.getSetCookie()) {
      const [pair = ''] = line.split(';');
      const index = pair.indexOf('=');
      const value = pair.slice(index + 1);
      if (value === '' || /expires=Thu, 01 Jan 1970/i.test(line)) cookies.delete(pair.slice(0, index));
      else cookies.set(pair.slice(0, index), value);
    }
    return res;
  };
  const headers = () => ({ origin: base, 'sec-fetch-site': 'same-origin', ...(cookies.size > 0 ? { cookie: [...cookies].map(([name, value]) => `${name}=${value}`).join('; ') } : {}) });
  return {
    get: async (path: string) => remember(await fetch(`${base}${path}`, { redirect: 'manual', headers: headers() })),
    post: async (path: string, form: Record<string, string>) =>
      remember(await fetch(`${base}${path}`, { method: 'POST', redirect: 'manual', headers: { 'content-type': 'application/x-www-form-urlencoded', ...headers() }, body: new URLSearchParams(form).toString() })),
  };
}

const page = (html: string) => new JSDOM(html).window.document;
const text = (html: string) => page(html).body.textContent?.replace(/\s+/g, ' ') ?? '';

/** Campos del formulario como los enviaría el navegador (las casillas, solo si están marcadas). */
function formFields(html: string, selector: string): Record<string, string> {
  const form = page(html).querySelector(selector);
  if (!form) throw new Error(`No se encontró ${selector}`);
  const fields: Record<string, string> = {};
  for (const element of form.querySelectorAll<HTMLInputElement>('input[name], select[name], textarea[name]')) {
    if (element.type === 'checkbox' && !element.checked) continue;
    fields[element.name] = element.value;
  }
  return fields;
}

describe('ventas entre la API real y el admin nuevo', () => {
  it('enlace desde el admin, venta que descuenta, el Cajero sin costos ni anulación y la anulación que devuelve la existencia', async () => {
    const { database, adminUrl } = await startStack();
    const owner = browser(adminUrl);
    expect((await owner.post('/acceso', { username: ADMIN_USER, password: ADMIN_PASSWORD })).status).toBe(303);
    const userForm = await (await owner.get('/usuarios/nuevo')).text();
    expect(page(userForm).querySelector('select[name="role"] option[value="cajero"]')?.textContent).toBe('Cajero');
    const created = await owner.post('/usuarios', { ...formFields(userForm, '#user-form'), username: 'caro', displayName: 'Caro Cajera', role: 'cajero', password: CARO_PASSWORD, passwordConfirmation: CARO_PASSWORD });
    expect(created.headers.get('location')).toBe('/usuarios?ok=created');

    // Una Reventa con 10 pza a $8 (preparada en la base, como en el e2e del inventario).
    const store = createPrismaInventoryStore({ prisma: database.prisma });
    const owners = await database.prisma.user.findFirstOrThrow({ where: { username: ADMIN_USER } });
    const author = { id: owners.id, name: owners.displayName };
    const category = await createInventoryRepository({ store }).createCategory({ name: 'Bebidas' }, author);
    const soda = await createInventoryRepository({ store }).createItem({ type: 'reventa', categoryId: category.id, name: 'Refresco de prueba', baseUnit: 'pza' }, author);
    await createKardexRepository({ store, timeZone: TIME_ZONE }).createPurchase({ occurredOn: businessDate(new Date(), TIME_ZONE), lines: [{ itemId: soda.id, quantity: '10', unit: 'pza', amount: '80.00' }] }, author);
    const stock = async () => (await database.prisma.inventoryStock.findUniqueOrThrow({ where: { itemId: soda.id } })).quantity.toFixed(3);

    // Enlace desde «Ventas → Enlaces» de Molotes: la primera unidad sin variantes.
    const sales = createSaleRepository({ store: createPrismaSalesStore({ prisma: database.prisma }), timeZone: TIME_ZONE });
    const unit = (await sales.options({ business: 'molotes' }, author)).units.find((entry) => entry.variants === null && entry.priceCents > 0);
    if (!unit) throw new Error('La semilla de Molotes no tiene unidades con precio');
    const links = await (await owner.get('/ventas/enlaces?negocio=molotes')).text();
    const editHref = [...page(links).querySelectorAll('a')].map((anchor) => anchor.getAttribute('href') ?? '').find((href) => href.startsWith('/ventas/enlaces/editar') && new URLSearchParams(href.split('?')[1]).get('unidad') === unit.key);
    expect(editHref).toBeDefined();
    const linkForm = await (await owner.get(editHref ?? '')).text();
    const saved = await owner.post('/ventas/enlaces/editar', { ...formFields(linkForm, '#sale-link-form'), action: 'save', itemId: String(soda.id), quantity: '1' });
    expect(saved.headers.get('location')).toBe('/ventas/enlaces?negocio=molotes&ok=saved');

    // El Cajero entra directo a Ventas; su venta de 2 descuenta 2 pza.
    const caro = browser(adminUrl);
    expect((await caro.post('/acceso', { username: 'caro', password: CARO_PASSWORD })).status).toBe(303);
    expect((await caro.get('/')).headers.get('location')).toBe('/ventas');
    const cashier = await database.prisma.user.findFirstOrThrow({ where: { username: 'caro' } });
    const total = unit.priceCents * 2;
    const { sale } = await sales.create({ business: 'molotes', lines: [{ unitKey: unit.key, quantity: 2 }], payments: [{ method: 'efectivo', amountCents: total }], expectedTotalCents: total }, { id: cashier.id, name: cashier.displayName }, { requestId: 'venta-e2e-000000000001', canManage: false });
    expect(await stock()).toBe('8.000');

    const list = await (await caro.get('/ventas')).text();
    expect(text(list)).toContain(`Folio ${sale.folio}`);
    expect([...page(list).querySelectorAll('thead th')].map((th) => th.textContent)).not.toContain('Costo');
    expect([...page(list).querySelectorAll('.admin-header__nav a')].map((anchor) => anchor.textContent)).toEqual(['Ventas']);
    expect(page(list).querySelector('.admin-header__subnav')).toBeNull();
    expect(page(list).querySelector('input[name="fecha"]')).toBeNull();
    const cashierDetail = await (await caro.get(`/ventas/${sale.id}`)).text();
    expect(text(cashierDetail)).not.toContain('Costo de lo vendido');
    expect(page(cashierDetail).querySelector(`a[href="/ventas/${sale.id}/anular"]`)).toBeNull();
    expect((await caro.get(`/ventas/${sale.id}/anular`)).status).toBe(403);
    expect((await caro.get('/ventas/enlaces')).status).toBe(403);
    expect((await caro.get('/inventario/existencias')).status).toBe(403);

    // El administrador anula con motivo: la venta queda «Anulada» con su folio y la existencia vuelve.
    const cancelForm = await (await owner.get(`/ventas/${sale.id}/anular`)).text();
    const cancelled = await owner.post(`/ventas/${sale.id}/anular`, { ...formFields(cancelForm, '#sale-cancel-form'), action: 'cancel', reason: 'Cliente canceló' });
    expect(cancelled.headers.get('location')).toBe(`/ventas/${sale.id}?ok=cancelled`);
    const detail = text(await (await owner.get(`/ventas/${sale.id}`)).text());
    expect(detail).toContain('Anulada');
    expect(detail).toContain('Cliente canceló');
    expect(await stock()).toBe('10.000');
  }, 120_000);
});
