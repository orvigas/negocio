import { join } from 'node:path';

import { JSDOM } from 'jsdom';
import { afterEach, describe, expect, it } from 'vitest';

import { pesos } from '@restaurante/contracts';
import { businessDate, createInventoryRepository, createKardexRepository } from '@restaurante/core/inventory';
import { createSaleRepository } from '@restaurante/core/sales';
import { createPrismaInventoryStore } from '@restaurante/db/prisma-inventory-store';
import { createPrismaSalesStore } from '@restaurante/db/prisma-sales-store';

import { ADMIN_ENV, ADMIN_PASSWORD, ADMIN_USER } from '../support/admin.ts';
import { makeDatabase } from '../support/database.ts';
import { freePorts, startServer } from '../support/process.ts';
import { databaseUrl } from '../support/test-database-config.ts';

/**
 * Ventas de extremo a extremo con los procesos reales (REQ-F-056, PR 2 y PR 3): la API contra MySQL e
 * inventory-manager, sin JavaScript. El administrador da de alta un Cajero desde «Usuarios» y enlaza una
 * unidad del menú con una Reventa desde «Ventas → Enlaces»; el Cajero cobra en el punto de venta (productos,
 * resumen y cobro, y el detalle con el folio), un reenvío no duplica la venta y la venta descuenta la
 * existencia (tampoco tras un 422, «Calcular cambio» o atrás y reenviar el paso 1, DEF-005); el formulario del
 * cobro es cerrado y del mismo origen; el Cajero la ve en su lista sin costos y no puede anularla; el
 * administrador la anula y la existencia vuelve. Otro caso recorre lo del Gerente y los errores del cobro: precio cambiado, captura
 * diferida sin nota y con nota, y la clave del envío reutilizada. El último (REQ-F-057, PR 2 y PR 3) recorre la
 * caja: el catálogo de formas de pago que arma los campos del cobro y el fondo sugerido; el Cajero abre la caja con
 * su conteo, cobra con propina en vales, registra un retiro y confirma el Z ciego (sin ver lo esperado) con su
 * resultado; el corte X y el detalle del Z para quien gestiona, y el Cajero sin acceso a esa gestión (CA-T2-17).
 * Sin la caja abierta, el cobro avisa «Abre la caja» y no registra la venta (CA-T2-3).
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
    post: async (path: string, form: Record<string, string>, override: Record<string, string> = {}) =>
      remember(await fetch(`${base}${path}`, { method: 'POST', redirect: 'manual', headers: { 'content-type': 'application/x-www-form-urlencoded', ...headers(), ...override }, body: new URLSearchParams(form).toString() })),
  };
}

const page = (html: string) => new JSDOM(html).window.document;
const text = (html: string) => page(html).body.textContent?.replace(/\s+/g, ' ') ?? '';

/** Campos del formulario como los enviaría el navegador (casillas y radios, solo si están marcados). */
function formFields(html: string, selector: string): Record<string, string> {
  const form = page(html).querySelector(selector);
  if (!form) throw new Error(`No se encontró ${selector}`);
  const fields: Record<string, string> = {};
  for (const element of form.querySelectorAll<HTMLInputElement>('input[name], select[name], textarea[name]')) {
    if ((element.type === 'checkbox' || element.type === 'radio') && !element.checked) continue;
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

    // Otro producto de Molotes, «no disponible» en la web: se ofrece igual, con su marca (CA-11).
    const other = (await sales.options({ business: 'molotes' }, author)).units.find((entry) => entry.productId !== unit.productId);
    if (!other) throw new Error('La semilla de Molotes necesita dos productos');
    await database.prisma.product.update({ where: { id: other.productId }, data: { available: false } });
    const birriaIds = new Set((await sales.options({ business: 'birria' }, author)).units.map((entry) => entry.productId));

    // El Cajero entra directo al punto de venta. Paso 1: solo productos de Molotes, el negocio marcado con su radio.
    const caro = browser(adminUrl);
    expect((await caro.post('/acceso', { username: 'caro', password: CARO_PASSWORD })).status).toBe(303);
    expect((await caro.get('/')).headers.get('location')).toBe('/ventas/nueva');
    const stepOne = await (await caro.get('/ventas/nueva?negocio=molotes')).text();
    expect(text(stepOne)).toContain('Paso 1 de 3');
    expect(page(stepOne).querySelector<HTMLInputElement>('input[name="negocio"][value="molotes"]')?.checked).toBe(true);
    const quantityNames = [...page(stepOne).querySelectorAll<HTMLInputElement>('[data-sale-quantity]')].map((input) => input.name);
    expect(quantityNames).toContain(`q.${unit.key}`);
    expect(quantityNames.some((name) => birriaIds.has(Number(/^qv?\.(?:\d+\.)?p(\d+):/.exec(name)?.[1])))).toBe(false);
    const otherCard = page(stepOne).querySelector(`input[name="q.${other.key}"]`)?.closest('.sale-product');
    expect(otherCard?.textContent).toContain('No disponible en la web');

    // Una cantidad fuera de 0 a 99 vuelve al paso 1 con el error junto a su campo (422).
    const stepOneForm = formFields(stepOne, '#sale-products-form');
    const tooMany = await caro.post('/ventas/nueva/resumen', { ...stepOneForm, [`q.${unit.key}`]: '100', action: 'review' });
    expect(tooMany.status).toBe(422);
    const tooManyPage = page(await tooMany.text());
    const tooManyId = tooManyPage.querySelector(`input[name="q.${unit.key}"]`)?.id ?? '';
    expect(tooManyPage.querySelector(`#${tooManyId}-error`)?.textContent).toContain('de 0 a 99');

    // Paso 2: resumen con el total de la API; pagos que no suman, con la diferencia en una alerta (CA-8).
    const total = unit.priceCents * 2;
    const stepOneSubmit = { ...stepOneForm, [`q.${unit.key}`]: '2', action: 'review' };
    const review = await caro.post('/ventas/nueva/resumen', stepOneSubmit);
    expect(review.status).toBe(200);
    const checkout = await review.text();
    expect(text(checkout)).toContain('Paso 2 de 3');
    expect(page(checkout).querySelector('[data-sale-total]')?.textContent).toBe(pesos(total));
    expect(page(checkout).querySelector('input[name="fecha"]')).toBeNull();
    const pay = formFields(checkout, '#sale-checkout-form');
    expect(pay['pago.efectivo']).toBe((total / 100).toFixed(2));

    // Sin la caja abierta (REQ-F-057, PT-2 y CA-T2-3): el cobro avisa y su enlace abre la caja en otra pestaña;
    // confirmar es 409 con lo escrito y no registra nada.
    const closedLink = page(checkout).querySelector<HTMLAnchorElement>('[role="alert"] a[href="/caja"]');
    expect(closedLink?.textContent).toBe('Abre la caja (se abre en otra pestaña)');
    expect(closedLink?.getAttribute('target')).toBe('_blank');
    const closedTry = await caro.post('/ventas/nueva/cobro', { ...pay, action: 'confirm' });
    expect(closedTry.status).toBe(409);
    expect(formFields(await closedTry.text(), '#sale-checkout-form').clave).toBe(pay.clave);
    expect(await database.prisma.sale.count()).toBe(0);
    // El Cajero abre la caja desde «Caja»: fondo sugerido $0 y conteo vacío, sin nota.
    const openPage = await (await caro.get('/caja')).text();
    expect(page(openPage).querySelector('h1')?.textContent).toBe('Abrir caja');
    expect((await caro.post('/caja/apertura', { ...formFields(openPage, '#cash-open-form'), action: 'open' })).headers.get('location')).toBe('/caja?ok=abierta');

    const short = await caro.post('/ventas/nueva/cobro', { ...pay, 'pago.efectivo': ((total - 100) / 100).toFixed(2), action: 'confirm' });
    expect(short.status).toBe(422);
    const shortHtml = await short.text();
    const shortAlert = page(shortHtml).querySelector('[role="alert"]');
    expect(shortAlert?.textContent).toContain(`faltan ${pesos(100)}`);

    // El formulario del cobro es cerrado: un campo desconocido o una línea incompleta son 400 y no registran nada.
    expect((await caro.post('/ventas/nueva/cobro', { ...pay, action: 'confirm', extra: '1' })).status).toBe(400);
    const incomplete = Object.fromEntries(Object.entries(pay).filter(([name]) => name !== 'l.0.q'));
    expect((await caro.post('/ventas/nueva/cobro', { ...incomplete, action: 'confirm' })).status).toBe(400);
    expect((await caro.post('/ventas/nueva/cobro', { ...pay, 'l.2.u': pay['l.0.u'] ?? '', 'l.2.q': '1', 'l.2.v': '', action: 'confirm' })).status).toBe(400);
    // Un POST desde otro origen (aun con el token CSRF del formulario) es 403 y no registra nada.
    expect((await caro.post('/ventas/nueva/cobro', { ...pay, action: 'confirm' }, { origin: 'http://otro.example', 'sec-fetch-site': 'cross-site' })).status).toBe(403);
    // Efectivo recibido menor que el pago en efectivo: 422 con el error junto a «Efectivo recibido».
    const lowCash = await caro.post('/ventas/nueva/cobro', { ...pay, recibido: ((total - 100) / 100).toFixed(2), action: 'change' });
    expect(lowCash.status).toBe(422);
    expect(page(await lowCash.text()).querySelector('#f-recibido-error')?.textContent).toContain('es menor que el pago en efectivo');
    // «Calcular cambio» repinta el cobro con el cambio y la misma clave del envío.
    const changeHtml = await (await caro.post('/ventas/nueva/cobro', { ...pay, recibido: ((total + 5000) / 100).toFixed(2), action: 'change' })).text();
    expect(page(changeHtml).querySelector('[data-sale-change]')?.textContent).toBe(pesos(5000));
    expect(await database.prisma.sale.count()).toBe(0);

    // Confirmar: 303 al detalle con el folio y el cambio. Un doble toque o el botón atrás reenvían lo mismo: una sola venta (CA-10).
    const confirmForm = { ...pay, recibido: ((total + 5000) / 100).toFixed(2), action: 'confirm' };
    const confirmed = await caro.post('/ventas/nueva/cobro', confirmForm);
    expect(confirmed.status).toBe(303);
    const location = confirmed.headers.get('location') ?? '';
    expect(location).toMatch(/^\/ventas\/\d+\?ok=created&cambio=5000$/);
    expect((await caro.post('/ventas/nueva/cobro', confirmForm)).headers.get('location')).toBe(location);
    // El cobro repintado tras un 422 o tras «Calcular cambio» lleva la misma clave: confirmarlo no duplica.
    for (const html of [shortHtml, changeHtml]) {
      const again = await caro.post('/ventas/nueva/cobro', { ...formFields(html, '#sale-checkout-form'), 'pago.efectivo': (total / 100).toFixed(2), recibido: ((total + 5000) / 100).toFixed(2), action: 'confirm' });
      expect(again.headers.get('location')).toBe(location);
    }
    // Atrás tras confirmar y reenviar el formulario del paso 1 (DEF-005): el cobro vuelve con la misma clave y una sola venta.
    const resent = await caro.post('/ventas/nueva/resumen', stepOneSubmit);
    expect(resent.status).toBe(200);
    expect((await caro.post('/ventas/nueva/cobro', { ...formFields(await resent.text(), '#sale-checkout-form'), recibido: ((total + 5000) / 100).toFixed(2), action: 'confirm' })).headers.get('location')).toBe(location);
    expect(await database.prisma.sale.count()).toBe(1);
    const sale = await database.prisma.sale.findFirstOrThrow();
    const registered = text(await (await caro.get(location)).text());
    expect(registered).toContain(`Venta registrada, folio ${sale.folio}.`);
    expect(registered).toContain(`Cambio: ${pesos(5000)}.`);
    expect(await stock()).toBe('8.000');

    const list = await (await caro.get('/ventas')).text();
    expect(text(list)).toContain(`Folio ${sale.folio}`);
    expect([...page(list).querySelectorAll('thead th')].map((th) => th.textContent)).not.toContain('Costo');
    expect([...page(list).querySelectorAll('.admin-header__nav a')].map((anchor) => anchor.textContent)).toEqual(['Ventas', 'Caja']);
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

  it('cobro del Gerente: precio cambiado, captura diferida sin nota y con nota, y la clave del envío reutilizada', async () => {
    const { database, adminUrl } = await startStack();
    const owner = browser(adminUrl);
    expect((await owner.post('/acceso', { username: ADMIN_USER, password: ADMIN_PASSWORD })).status).toBe(303);
    const admin = await database.prisma.user.findFirstOrThrow({ where: { username: ADMIN_USER } });
    const sales = createSaleRepository({ store: createPrismaSalesStore({ prisma: database.prisma }), timeZone: TIME_ZONE });
    const unit = (await sales.options({ business: 'molotes' }, { id: admin.id, name: admin.displayName })).units.find((entry) => entry.variants === null && entry.kind !== 'orden');
    if (!unit) throw new Error('La semilla de Molotes no tiene unidades con precio unitario');

    const stepOne = await (await owner.get('/ventas/nueva?negocio=molotes')).text();
    const checkout = await (await owner.post('/ventas/nueva/resumen', { ...formFields(stepOne, '#sale-products-form'), [`q.${unit.key}`]: '1', action: 'review' })).text();
    const pay = formFields(checkout, '#sale-checkout-form');

    // El precio cambia mientras se cobra: al repintar con «Calcular cambio», 409 con el aviso; al confirmar,
    // 409 con el total vigente y un aviso con foco (DT-7); no se registra nada.
    const newPrice = unit.priceCents + 1000;
    await database.prisma.product.update({ where: { id: unit.productId }, data: { priceCents: newPrice } });
    const repainted = await owner.post('/ventas/nueva/cobro', { ...pay, action: 'change' });
    expect(repainted.status).toBe(409);
    expect(page(await repainted.text()).querySelector('[role="alert"]')?.textContent).toContain('Un precio cambió');
    const changed = await owner.post('/ventas/nueva/cobro', { ...pay, action: 'confirm' });
    expect(changed.status).toBe(409);
    const changedHtml = await changed.text();
    expect(page(changedHtml).querySelector('[role="alert"]')?.textContent).toContain('Un precio cambió');
    expect(page(changedHtml).querySelector('[data-sale-total]')?.textContent).toBe(pesos(newPrice));
    expect(await database.prisma.sale.count()).toBe(0);

    // Captura diferida (CA-17): con fecha y sin nota, el error va junto a la nota; con nota, queda con esa fecha del negocio.
    const yesterday = businessDate(new Date(Date.now() - 86_400_000), TIME_ZONE);
    const late = { ...formFields(changedHtml, '#sale-checkout-form'), 'pago.efectivo': (newPrice / 100).toFixed(2), fecha: `${yesterday}T12:00`, action: 'confirm' };
    const noNote = await owner.post('/ventas/nueva/cobro', { ...late, nota: '' });
    expect(noNote.status).toBe(422);
    expect(page(await noNote.text()).querySelector('#f-nota-error')?.textContent).toContain('Escribe por qué');
    const withNote = await owner.post('/ventas/nueva/cobro', { ...late, nota: 'Sin red al mediodía' });
    expect(withNote.status).toBe(303);
    const sale = await database.prisma.sale.findFirstOrThrow();
    expect(sale.businessDate.toISOString().slice(0, 10)).toBe(yesterday);
    expect(sale.totalCents).toBe(newPrice);

    // La misma pantalla con otro contenido (otro pago): 409, la venta ya se registró con su folio (DT-3).
    const reused = await owner.post('/ventas/nueva/cobro', { ...late, nota: 'Sin red al mediodía', 'pago.efectivo': '', 'pago.tarjeta': (newPrice / 100).toFixed(2) });
    expect(reused.status).toBe(409);
    expect(text(await reused.text())).toContain(`Esta venta ya se registró (folio ${sale.folio})`);
    expect(await database.prisma.sale.count()).toBe(1);
  }, 120_000);

  it('caja (REQ-F-057): formas de pago en el cobro, fondo, apertura, cobro con propina en vales, retiro, Z ciego con su resultado y el Cajero sin la gestión', async () => {
    const { database, adminUrl } = await startStack();
    const owner = browser(adminUrl);
    expect((await owner.post('/acceso', { username: ADMIN_USER, password: ADMIN_PASSWORD })).status).toBe(303);
    const admin = await database.prisma.user.findFirstOrThrow({ where: { username: ADMIN_USER } });
    const author = { id: admin.id, name: admin.displayName };
    const sales = createSaleRepository({ store: createPrismaSalesStore({ prisma: database.prisma }), timeZone: TIME_ZONE });
    const unit = (await sales.options({ business: 'molotes' }, author)).units.find((entry) => entry.variants === null && entry.priceCents > 0);
    if (!unit) throw new Error('La semilla de Molotes no tiene unidades con precio');
    const checkoutFields = async () => {
      const stepOne = await (await owner.get('/ventas/nueva?negocio=molotes')).text();
      const checkout = await (await owner.post('/ventas/nueva/resumen', { ...formFields(stepOne, '#sale-products-form'), [`q.${unit.key}`]: '1', action: 'review' })).text();
      return { checkout, names: Object.keys(formFields(checkout, '#sale-checkout-form')).filter((name) => name.startsWith('pago.')) };
    };

    // Catálogo (CA-T2-5): una forma nueva aparece en el cobro; desactivada, desaparece. Efectivo no se puede desactivar.
    expect((await checkoutFields()).names).toEqual(['pago.efectivo', 'pago.tarjeta', 'pago.transferencia', 'pago.vales']);
    const methodsPage = await (await owner.get('/caja/formas-de-pago')).text();
    const created = await owner.post('/caja/formas-de-pago', { _csrf: formFields(methodsPage, '.cash-form')._csrf ?? '', action: 'create', name: 'Monedero', countMode: 'importe' });
    expect(created.headers.get('location')).toBe('/caja/formas-de-pago?ok=created');
    const { names, checkout } = await checkoutFields();
    expect(names).toEqual(['pago.efectivo', 'pago.tarjeta', 'pago.transferencia', 'pago.vales', 'pago.monedero']);
    expect(page(checkout).querySelector('label[for="f-pago-monedero"]')?.textContent).toBe('Monedero');
    // Más campos de pago que el tope de formas activas (12) es un formulario manipulado: 400, sin venta.
    const flooded = Object.fromEntries(Array.from({ length: 13 }, (_, index) => [`pago.forma-${index + 1}`, '']));
    const extraFields = { ...formFields(checkout, '#sale-checkout-form'), ...flooded, action: 'confirm' };
    expect((await owner.post('/ventas/nueva/cobro', extraFields)).status).toBe(400);
    expect(await database.prisma.sale.count()).toBe(0);
    const editForm = await (await owner.get('/caja/formas-de-pago/monedero/editar')).text();
    const deactivated = await owner.post('/caja/formas-de-pago/monedero', { ...formFields(editForm, '#cash-method-form'), action: 'save', active: '0' });
    expect(deactivated.headers.get('location')).toBe('/caja/formas-de-pago?ok=saved');
    expect((await checkoutFields()).names).not.toContain('pago.monedero');
    const cashForm = await (await owner.get('/caja/formas-de-pago/efectivo/editar')).text();
    expect(page(cashForm).querySelector('select[name="active"]')).toBeNull();
    // Un formulario manipulado que intenta desactivar Efectivo no lo cambia (solo el nombre viaja).
    const forced = await owner.post('/caja/formas-de-pago/efectivo', { ...formFields(cashForm, '#cash-method-form'), action: 'save', active: '0' });
    expect(forced.status).toBe(303);
    expect((await checkoutFields()).names[0]).toBe('pago.efectivo');

    // Fondo sugerido con su historial.
    const floatPage = await (await owner.get('/caja/fondo')).text();
    const savedFloat = await owner.post('/caja/fondo', { ...formFields(floatPage, '.cash-form'), action: 'save', amountCents: '1000' });
    expect(savedFloat.headers.get('location')).toBe('/caja/fondo?ok=float');
    expect(text(await (await owner.get('/caja/fondo')).text())).toContain(`Vigente: ${pesos(100_000)}.`);

    // Corte X: sin caja, el aviso.
    expect(text(await (await owner.get('/caja/corte-x')).text())).toContain('La caja está cerrada.');

    // El Cajero abre la caja (RF-T2-3): «Calcular total» suma en el servidor; contar distinto del fondo pide nota.
    const userForm = await (await owner.get('/usuarios/nuevo')).text();
    await owner.post('/usuarios', { ...formFields(userForm, '#user-form'), username: 'caro', displayName: 'Caro Cajera', role: 'cajero', password: CARO_PASSWORD, passwordConfirmation: CARO_PASSWORD });
    const caro = browser(adminUrl);
    expect((await caro.post('/acceso', { username: 'caro', password: CARO_PASSWORD })).status).toBe(303);
    const openPage = await (await caro.get('/caja')).text();
    expect(text(openPage)).toContain(`Fondo sugerido: ${pesos(100_000)}.`);
    const openForm = formFields(openPage, '#cash-open-form');
    const reviewed = await caro.post('/caja/apertura', { ...openForm, 'd.billete-50000': '1', action: 'review' });
    expect(reviewed.status).toBe(200);
    const reviewedHtml = await reviewed.text();
    expect(page(reviewedHtml).querySelector('.cash-total strong')?.textContent).toBe(pesos(50_000));
    expect(text(reviewedHtml)).toContain(`Difiere del fondo sugerido por -${pesos(50_000)}`);
    const noNote = await caro.post('/caja/apertura', { ...formFields(reviewedHtml, '#cash-open-form'), action: 'open' });
    expect(noNote.status).toBe(422);
    expect(page(await noNote.text()).querySelector('#f-nota-error')?.textContent).toContain('escribe por qué');
    const opened = await caro.post('/caja/apertura', { ...openForm, 'd.billete-50000': '2', action: 'open' });
    expect(opened.headers.get('location')).toBe('/caja?ok=abierta');
    // Un doble envío del mismo formulario no abre otra caja.
    expect((await caro.post('/caja/apertura', { ...openForm, 'd.billete-50000': '2', action: 'open' })).headers.get('location')).toBe('/caja?ok=abierta');
    expect(await database.prisma.cashSession.count()).toBe(1);

    // Cobro con propina (DT-T2-15, CA-T2-4): la sugerida del 10 % como radio, en vales, que pagan venta y propina.
    const stepOne = await (await caro.get('/ventas/nueva?negocio=molotes')).text();
    const tipCheckout = await (await caro.post('/ventas/nueva/resumen', { ...formFields(stepOne, '#sale-products-form'), [`q.${unit.key}`]: '1', action: 'review' })).text();
    const tipCents = Math.floor((unit.priceCents * 10 + 50) / 100);
    const tipRadio = page(tipCheckout).querySelector<HTMLInputElement>(`input[name="propina"][value="${tipCents}"]`);
    expect(tipRadio?.closest('label')?.textContent?.replace(/\s+/g, ' ').trim()).toBe(`10 % (${pesos(tipCents)})`);
    expect(page(tipCheckout).querySelector<HTMLInputElement>('input[name="propina"][value="0"]')?.checked).toBe(true);
    const tipForm = { ...formFields(tipCheckout, '#sale-checkout-form'), propina: String(tipCents), 'propina.forma': 'vales', 'pago.efectivo': '', 'pago.vales': (unit.priceCents / 100).toFixed(2), action: 'confirm' };
    // Pagos que solo cubren la venta: 422, faltan la propina.
    const shortTip = await caro.post('/ventas/nueva/cobro', tipForm);
    expect(shortTip.status).toBe(422);
    expect(page(await shortTip.text()).querySelector('[role="alert"]')?.textContent).toContain(`faltan ${pesos(tipCents)}`);
    const tipped = await caro.post('/ventas/nueva/cobro', { ...tipForm, 'pago.vales': ((unit.priceCents + tipCents) / 100).toFixed(2) });
    expect(tipped.status).toBe(303);
    const tippedSale = await database.prisma.sale.findFirstOrThrow();
    expect(tippedSale.tipCents).toBe(tipCents);
    expect(tippedSale.tipMethod).toBe('vales');

    // Un retiro de efectivo con motivo (RF-T2-5).
    const movementsPage = await (await caro.get('/caja/movimientos')).text();
    const movementForm = { ...formFields(movementsPage, 'form.cash-form'), tipo: 'retiro', motivo: 'Compra de hielo', action: 'save' };
    // DEF-006: un importe que no es válido nunca se lee como $0: 422 junto al campo, con lo escrito y sin movimiento.
    const badMovement = await caro.post('/caja/movimientos', { ...movementForm, importe: '1,000' });
    expect(badMovement.status).toBe(422);
    const badMovementPage = page(await badMovement.text());
    expect(badMovementPage.querySelector('#f-importe-error')?.textContent).toContain('Escribe un importe en pesos');
    expect(badMovementPage.querySelector<HTMLInputElement>('#f-importe')?.value).toBe('1,000');
    expect(await database.prisma.cashMovement.count()).toBe(0);
    const withdrawal = await caro.post('/caja/movimientos', { ...movementForm, importe: '100' });
    expect(withdrawal.headers.get('location')).toBe('/caja/movimientos?ok=movimiento');
    expect(text(await (await caro.get('/caja/movimientos')).text())).toContain('Compra de hielo');

    // Corte X para quien gestiona: lo esperado por forma, con la propina y el retiro.
    const cutX = await (await owner.get('/caja/corte-x')).text();
    const xRows = [...page(cutX).querySelectorAll('#cash-x-lines-caption ~ tbody tr')].map((row) => row.textContent?.replace(/\s+/g, ' ').trim());
    expect(xRows.find((row) => row?.startsWith('Vales'))).toContain(pesos(unit.priceCents + tipCents));
    expect(xRows.find((row) => row?.startsWith('Efectivo'))).toContain(pesos(90_000));

    // Corte Z ciego (CA-T2-8): el Cajero cuenta sin ver lo esperado; «Calcular total» suma en el servidor.
    const zPage = await (await caro.get('/caja/corte-z')).text();
    expect(text(zPage)).not.toMatch(/Esperado|Diferencia/);
    expect(text(zPage)).not.toContain(pesos(90_000));
    expect(text(zPage)).not.toContain(pesos(unit.priceCents + tipCents));
    expect(page(zPage).querySelector('input[name="m.transferencia"]')).toBeNull();
    const zForm = { ...formFields(zPage, '#cash-z-form'), 'd.billete-50000': '1', otras: '400', 'm.vales': ((unit.priceCents + tipCents) / 100).toFixed(2), 'm.tarjeta': '0' };
    // DEF-006: un importe contado que no es válido no confirma el Z: 422 junto a su campo, con lo escrito, la caja
    // sigue abierta y la misma clave sirve para confirmar después.
    const badZ = await caro.post('/caja/corte-z', { ...zForm, 'm.vales': '1,000.00', action: 'confirm' });
    expect(badZ.status).toBe(422);
    const badZPage = page(await badZ.text());
    expect(badZPage.querySelector('#f-m-vales-error')?.textContent).toContain('Escribe un importe en pesos');
    expect(badZPage.querySelector<HTMLInputElement>('#f-m-vales')?.value).toBe('1,000.00');
    expect(await database.prisma.cashCut.count()).toBe(0);
    const zReview = await (await caro.post('/caja/corte-z', { ...zForm, action: 'review' })).text();
    expect([...page(zReview).querySelectorAll('#cash-z-form .cash-total strong')].map((total) => total.textContent)).toEqual([pesos(90_000), pesos(90_000 + unit.priceCents + tipCents)]);
    expect(text(zReview)).not.toMatch(/Esperado|Diferencia|Cuadra|Faltante|Sobrante/);
    const closed = await caro.post('/caja/corte-z', { ...zForm, action: 'confirm' });
    const session = await database.prisma.cashSession.findFirstOrThrow();
    expect(closed.headers.get('location')).toBe(`/caja/cortes/${session.id}?ok=corte`);
    // Resultado del Z: contado y diferencia por forma, sin imprimir; recontar ya no es posible.
    const result = await (await caro.get(`/caja/cortes/${session.id}?ok=corte`)).text();
    const resultRows = [...page(result).querySelectorAll('#cash-result-caption ~ tbody tr')].map((row) => row.textContent?.replace(/\s+/g, ' ').trim());
    expect(resultRows.find((row) => row?.startsWith('Efectivo'))).toContain('Cuadra');
    expect(resultRows.find((row) => row?.startsWith('Vales'))).toContain('Cuadra');
    expect(page(result).querySelector('main button')).toBeNull();
    expect((await caro.post('/caja/corte-z', { ...zForm, action: 'confirm' })).headers.get('location')).toBe(`/caja/cortes/${session.id}?ok=corte`);
    expect((await caro.get('/caja/corte-z')).headers.get('location')).toBe('/caja?ok=cerrada');

    // El detalle del Z en el historial de quien gestiona.
    const cuts = await (await owner.get('/caja/cortes')).text();
    expect(page(cuts).querySelector<HTMLAnchorElement>(`a[href="/caja/cortes/${session.id}"]`)).not.toBeNull();
    const detail = await (await owner.get(`/caja/cortes/${session.id}`)).text();
    expect(text(detail)).toContain('Sin ajustes posteriores al corte.');
    expect(text(detail)).toContain('Cuadra');
    expect((await owner.get('/caja/fuera-de-corte')).status).toBe(200);

    // El Cajero ve «Caja» con la operación, pero no llega a la gestión (CA-T2-9).
    const posPage = await (await caro.get('/caja')).text();
    expect([...page(posPage).querySelectorAll('.admin-header__nav a')].map((link) => link.textContent)).toContain('Caja');
    expect([...page(posPage).querySelectorAll('.admin-header__subnav a')].map((link) => link.textContent)).toEqual(['Caja', 'Entradas y retiros', 'Corte Z']);
    for (const path of ['/caja/corte-x', '/caja/cortes', '/caja/fuera-de-corte', '/caja/formas-de-pago', '/caja/fondo']) expect((await caro.get(path)).status, path).toBe(403);
  }, 120_000);
});
