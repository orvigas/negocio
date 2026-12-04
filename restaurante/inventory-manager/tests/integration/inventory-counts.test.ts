import { describe, expect, it } from 'vitest';

import type { InventoryItem } from '@restaurante/contracts';

import type { DoubleUser } from '../support/api-double.ts';
import { ANA, CORA, ELI, GEMA, dom, formFields, startInventory } from '../support/browser.ts';

/**
 * Conteos físicos en el admin (REQ-F-052, RF-T4-4, CA-13 a CA-15, CA-17, CA-18 y CA-27) contra el doble de
 * /api/v1/admin/inventario, sin JavaScript: abrir, capturar con la existencia a la vista, revisar con un motivo por
 * diferencia (errores en su línea) y aplicar; Cocina no ve ni abre Conteos. Las reglas y los números están en
 * api/tests. Datos ficticios.
 */

const AT = '2026-11-26T10:00:00-06:00';
let next = 800;

function addItem(items: InventoryItem[], name: string, extra: Partial<InventoryItem> = {}): InventoryItem {
  const item: InventoryItem = { id: ++next, kind: 'simple', type: 'insumo', parentId: null, categoryId: 1, name, description: null, sku: null, baseUnit: 'kg', units: [], active: true, version: 1, createdAt: AT, updatedAt: AT, updatedBy: 'Semilla', referenceCost: null, inventoriable: true, minQuantity: null, reorderPoint: null, keyInput: false, ...extra };
  items.push(item);
  return item;
}

async function as(user: DoubleUser) {
  const h = await startInventory({ users: [ANA, ELI, GEMA, CORA] });
  h.api.inventory.categories.push({ id: 1, name: 'Abarrotes ficticios', active: true, createdAt: AT, updatedAt: AT });
  const masa = addItem(h.api.inventory.items, 'Masa ficticia', { units: [{ name: 'bulto', factor: '25.000' }] });
  const sal = addItem(h.api.inventory.items, 'Sal ficticia');
  h.api.inventory.counts.stock.set(masa.id, '12.000');
  h.api.inventory.counts.stock.set(sal.id, '3.000');
  const browser = h.browser();
  expect((await browser.login(user)).status).toBe(303);
  return { h, browser, masa, sal };
}

const text = (html: string) => dom(html).body.textContent?.replace(/\s+/g, ' ') ?? '';
const location = (res: Response) => new URL(res.headers.get('location') ?? '', 'http://x').pathname + new URL(res.headers.get('location') ?? '', 'http://x').search;

describe('conteos físicos (REQ-F-052, RF-T4-4)', () => {
  it('CA-13, CA-14, CA-15 y CA-27: abre, captura junto a la existencia, revisa con el motivo en su línea y aplica hasta el documento', async () => {
    const { h, browser, masa, sal } = await as(GEMA);
    const list = await (await browser.get('/inventario/conteos')).text();
    expect(dom(list).querySelector('.admin-header__subnav a[aria-current]')?.textContent).toBe('Conteos');
    expect(text(list)).toContain('Aún no hay conteos.');

    const openForm = await (await browser.get('/inventario/conteos/nuevo')).text();
    expect([...dom(openForm).querySelectorAll('#f-categoryId option')].map((option) => option.textContent)).toEqual(['Todo el inventario', 'Categoría Abarrotes ficticios']);
    const opened = await browser.post('/inventario/conteos/nuevo', { ...formFields(openForm, '#inventory-count-open'), action: 'open' });
    expect(opened.status).toBe(303);
    const count = h.api.inventory.counts.counts[0];
    expect(location(opened)).toBe(`/inventario/conteos/${count?.id}/captura?ok=created`);
    expect(h.api.inventory.counts.writes[0]?.key).toMatch(/^[\w-]{16,}$/);

    // Doble envío del mismo formulario (misma clave): la API responde 200 y se llega a la captura del mismo conteo.
    const twice = await browser.post('/inventario/conteos/nuevo', { ...formFields(openForm, '#inventory-count-open'), action: 'open' });
    expect([twice.status, location(twice)]).toEqual([303, `/inventario/conteos/${count?.id}/captura?ok=created`]);
    expect(h.api.inventory.counts.counts).toHaveLength(1);

    // CA-13: un segundo conteo (formulario nuevo) se rechaza con el enlace al abierto.
    const freshForm = await (await browser.get('/inventario/conteos/nuevo')).text();
    const again = await browser.post('/inventario/conteos/nuevo', { ...formFields(freshForm, '#inventory-count-open'), action: 'open' });
    expect(again.status).toBe(409);
    expect(dom(await again.text()).querySelector(`a[href="/inventario/conteos/${count?.id}"]`)?.textContent).toContain(`#${count?.id}`);

    // CA-14: junto a cada artículo, su existencia de ahora; con etiquetas y la unidad del artículo o sus empaques.
    const capturePath = `/inventario/conteos/${count?.id}/captura`;
    const sheet = await (await browser.get(capturePath)).text();
    const page = dom(sheet);
    expect([...page.querySelectorAll('fieldset.kardex-line legend')].map((legend) => legend.textContent)).toEqual(['Masa ficticia', 'Sal ficticia']);
    expect(text(sheet)).toContain('Existencia de ahora 12 kg');
    expect(page.querySelector('label[for="f-lines-0-quantity"]')?.textContent).toBe('Contado');
    expect([...page.querySelectorAll('#f-lines-0-unit option')].map((option) => option.textContent)).toEqual(['kg', 'bulto']);

    const bad = await browser.post(capturePath, { ...formFields(sheet, '#inventory-count-capture'), 'lines.0.quantity': '10,5', action: 'review' });
    expect(bad.status).toBe(422);
    const badPage = dom(await bad.text());
    expect(badPage.querySelector('#f-lines-0-quantity')?.getAttribute('aria-invalid')).toBe('true');
    expect(badPage.querySelector('#f-lines-0-quantity')?.getAttribute('value')).toBe('10,5');
    expect(badPage.querySelector('a[href="#f-lines-0-quantity"]')?.textContent).toContain('Masa ficticia');

    const saved = await browser.post(capturePath, { ...formFields(sheet, '#inventory-count-capture'), 'lines.0.quantity': '10', 'lines.1.quantity': '3', action: 'review' });
    expect([saved.status, location(saved)]).toEqual([303, `/inventario/conteos/${count?.id}/revisar`]);
    expect(h.api.inventory.counts.writes.at(-1)?.body).toEqual({ lines: [{ itemId: masa.id, quantity: '10', unit: 'kg' }, { itemId: sal.id, quantity: '3', unit: 'kg' }] });

    // CA-15: solo la diferencia pide motivo; sin él, el error va en su línea.
    const reviewPath = `/inventario/conteos/${count?.id}/revisar`;
    const review = await (await browser.get(reviewPath)).text();
    expect([...dom(review).querySelectorAll('fieldset.kardex-line legend')].map((legend) => legend.textContent)).toEqual(['Masa ficticia: −2 kg']);
    expect([...dom(review).querySelectorAll('#f-lines-0-reason option')].map((option) => option.getAttribute('value'))).toEqual(['', 'consumo_no_registrado', 'merma_no_registrada', 'error_captura', 'otro']);
    const noReason = await browser.post(reviewPath, { ...formFields(review, '#inventory-count-review'), action: 'apply' });
    expect(noReason.status).toBe(422);
    const noReasonPage = dom(await noReason.text());
    expect(noReasonPage.querySelector('#f-lines-0-reason')?.getAttribute('aria-invalid')).toBe('true');
    expect(noReasonPage.querySelector('#f-lines-0-reason-error')?.textContent).toContain('Elige el motivo');
    const noNote = await browser.post(reviewPath, { ...formFields(review, '#inventory-count-review'), 'lines.0.reason': 'otro', action: 'apply' });
    expect(dom(await noNote.text()).querySelector('#f-lines-0-reason option[selected]')?.getAttribute('value')).toBe('otro');
    // Si la API rechaza el tamaño (413), se conserva lo escrito con un aviso; nunca 503.
    h.api.inventory.counts.tooLargeNext = true;
    const tooLarge = await browser.post(reviewPath, { ...formFields(review, '#inventory-count-review'), 'lines.0.reason': 'otro', 'lines.0.note': 'Nota ficticia larga', action: 'apply' });
    expect(tooLarge.status).toBe(413);
    const tooLargePage = dom(await tooLarge.text());
    expect(tooLargePage.querySelector('#f-lines-0-reason option[selected]')?.getAttribute('value')).toBe('otro');
    expect(tooLargePage.querySelector('#f-lines-0-note')?.getAttribute('value')).toBe('Nota ficticia larga');
    expect(text(tooLargePage.documentElement.outerHTML)).toContain('La revisión es demasiado grande para enviarla.');
    expect(h.api.inventory.counts.counts[0]?.status).toBe('abierto');

    const applied = await browser.post(reviewPath, { ...formFields(review, '#inventory-count-review'), 'lines.0.reason': 'merma_no_registrada', action: 'apply' });
    expect(applied.status).toBe(303);
    expect(location(applied)).toBe(`/inventario/documentos/${h.api.inventory.counts.counts[0]?.documentId}?ok=created`);
    expect(h.api.inventory.counts.writes.at(-1)?.body).toEqual({ lines: [{ itemId: masa.id, reason: 'merma_no_registrada', note: null }] });

    // CA-17: aplicado, ya no ofrece capturar, aplicar ni cancelar; capturar responde con el aviso del conteo cerrado.
    const detail = await (await browser.get(`/inventario/conteos/${count?.id}`)).text();
    expect(text(detail)).toContain('Aplicado');
    expect(dom(detail).querySelector(`a[href="${capturePath}"], a[href="${reviewPath}"]`)).toBeNull();
    expect((await browser.get(capturePath)).status).toBe(303);
    const closed = await browser.post(capturePath, { ...formFields(sheet, '#inventory-count-capture'), action: 'save' });
    expect(closed.status).toBe(409);
  });

  it('artículo inactivado después de capturarlo: el resumen enlaza a un control que existe y dice cómo seguir; la captura se vuelve a pintar por artículo (REQ-F-055, R-4)', async () => {
    const { h, browser, masa, sal } = await as(GEMA);
    const azucar = addItem(h.api.inventory.items, 'Azúcar ficticia');
    const openForm = await (await browser.get('/inventario/conteos/nuevo')).text();
    await browser.post('/inventario/conteos/nuevo', { ...formFields(openForm, '#inventory-count-open'), action: 'open' });
    const id = h.api.inventory.counts.counts[0]?.id;
    const capturePath = `/inventario/conteos/${id}/captura`;
    const sheet = await (await browser.get(capturePath)).text();
    expect([...dom(sheet).querySelectorAll('fieldset.kardex-line legend')].map((legend) => legend.textContent)).toEqual(['Azúcar ficticia', 'Masa ficticia', 'Sal ficticia']);
    // Línea 0: Azúcar; 1: Masa; 2: Sal.
    expect((await browser.post(capturePath, { ...formFields(sheet, '#inventory-count-capture'), 'lines.0.quantity': '1', 'lines.1.quantity': '10', 'lines.2.quantity': '3', action: 'save' })).status).toBe(303);

    // Captura: la hoja ya abierta incluye Azúcar, que se inactiva antes de guardar. Lo escrito sigue en su artículo.
    azucar.active = false;
    const capture = await browser.post(capturePath, { ...formFields(sheet, '#inventory-count-capture'), 'lines.0.quantity': '2', 'lines.1.quantity': '11', 'lines.2.quantity': '4,5', action: 'save' });
    expect(capture.status).toBe(422);
    const capturePage = dom(await capture.text());
    expect([...capturePage.querySelectorAll('fieldset.kardex-line legend')].map((legend) => legend.textContent)).toEqual(['Masa ficticia', 'Sal ficticia']);
    expect([capturePage.querySelector('#f-lines-0-quantity')?.getAttribute('value'), capturePage.querySelector('#f-lines-1-quantity')?.getAttribute('value')]).toEqual(['11', '4,5']);
    expect(capturePage.querySelector('#f-lines-0-quantity')?.getAttribute('aria-invalid')).toBeNull();
    expect(capturePage.querySelector('#f-lines-1-quantity')?.getAttribute('aria-invalid')).toBe('true');
    const captureSummary = capturePage.querySelector('[role="alert"]')?.textContent?.replace(/\s+/g, ' ') ?? '';
    expect(captureSummary).toContain('Un artículo que ya no está en esta página: El artículo se inactivó: reactívalo para contarlo o cancela el conteo.');
    for (const link of capturePage.querySelectorAll('[role="alert"] a[href^="#"]')) expect(capturePage.getElementById(link.getAttribute('href')?.slice(1) ?? ''), link.getAttribute('href') ?? '').not.toBeNull();

    // Revisión: Azúcar (capturada antes de inactivarse) tiene diferencia; el enlace lleva a su «Motivo».
    const reviewPath = `/inventario/conteos/${id}/revisar`;
    const review = await (await browser.get(reviewPath)).text();
    expect([...dom(review).querySelectorAll('fieldset.kardex-line legend')].map((legend) => legend.textContent)).toEqual(['Azúcar ficticia: +1 kg', 'Masa ficticia: −2 kg']);
    const applied = await browser.post(reviewPath, { ...formFields(review, '#inventory-count-review'), 'lines.0.reason': 'error_captura', 'lines.1.reason': 'error_captura', action: 'apply' });
    expect(applied.status).toBe(422);
    const reviewPage = dom(await applied.text());
    const link = reviewPage.querySelector('[role="alert"] a[href="#f-lines-0-reason"]');
    expect(link?.textContent).toContain('Azúcar ficticia');
    expect(link?.textContent).toContain('reactívalo para contarlo o cancela el conteo');
    expect(reviewPage.getElementById('f-lines-0-reason')?.getAttribute('aria-invalid')).toBe('true');
    expect(reviewPage.querySelector('#f-lines-0-reason-error')?.textContent).toContain('cancela el conteo');
    for (const anchor of reviewPage.querySelectorAll('[role="alert"] a[href^="#"]')) expect(reviewPage.getElementById(anchor.getAttribute('href')?.slice(1) ?? ''), anchor.getAttribute('href') ?? '').not.toBeNull();
    expect([h.api.inventory.counts.counts[0]?.status, masa.active, sal.active]).toEqual(['abierto', true, true]);
  });

  it('cancelar pide confirmación y no mueve existencias; con la API ocupada responde 503 sin cancelar', async () => {
    const { h, browser } = await as(ANA);
    const openForm = await (await browser.get('/inventario/conteos/nuevo')).text();
    await browser.post('/inventario/conteos/nuevo', { ...formFields(openForm, '#inventory-count-open'), action: 'open' });
    const id = h.api.inventory.counts.counts[0]?.id;
    const confirm = await (await browser.get(`/inventario/conteos/${id}/cancelar`)).text();
    expect(text(confirm)).toContain('Se cierra sin tocar ninguna existencia');
    h.api.inventory.counts.busyNext = true;
    const busy = await browser.post(`/inventario/conteos/${id}/cancelar`, { ...formFields(confirm, '#inventory-count-cancel'), action: 'cancel' });
    expect([busy.status, h.api.inventory.counts.counts[0]?.status]).toEqual([503, 'abierto']);
    const done = await browser.post(`/inventario/conteos/${id}/cancelar`, { ...formFields(confirm, '#inventory-count-cancel'), action: 'cancel' });
    expect([done.status, location(done), h.api.inventory.counts.counts[0]?.status]).toEqual([303, `/inventario/conteos/${id}?ok=cancelled`, 'cancelado']);
  });

  it('CA-18: Cocina no ve Conteos en la navegación y recibe 403 en sus pantallas; el Editor, también', async () => {
    for (const user of [CORA, ELI]) {
      const { h, browser } = await as(user);
      for (const path of ['/inventario/conteos', '/inventario/conteos/nuevo', '/inventario/conteos/1', '/inventario/conteos/1/captura', '/inventario/conteos/1/revisar']) {
        expect((await browser.get(path)).status, `${user.username} ${path}`).toBe(403);
      }
      expect(h.api.inventory.counts.writes).toEqual([]);
    }
    const { browser } = await as(CORA);
    const stock = await (await browser.get('/inventario/existencias')).text();
    expect([...dom(stock).querySelectorAll('.admin-header__subnav a')].map((link) => link.textContent)).not.toContain('Conteos');
  });
});
