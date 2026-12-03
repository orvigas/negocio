import { describe, expect, it } from 'vitest';

import type { DoubleUser } from '../support/api-double.ts';
import { ANA, CORA, ELI, GEMA, dom, startInventory } from '../support/browser.ts';

/**
 * Reportes del inventario en el admin (REQ-F-053, PR 1) contra el doble de /api/v1/admin/inventario/reportes,
 * sin JavaScript: acceso por rol y enlace «Reportes» (CA-1), filtros en la URL con los nombres de la API, errores
 * en su campo sin datos (CA-12), tablas con `caption` y `th` (CA-15) y 503 con la API caída (CA-17). Los cálculos
 * están en api/tests. Datos ficticios.
 */

const REPORT_PATHS = ['/inventario/reportes', '/inventario/reportes/kardex', '/inventario/reportes/valorizacion', '/inventario/reportes/compras', '/inventario/reportes/precios'];
const AT = '2026-12-02T10:00:00-06:00';
const ITEM = { id: 41, name: 'Masa ficticia', kind: 'simple' as const, type: 'insumo' as const, baseUnit: 'kg' as const, active: true };

async function as(user: DoubleUser) {
  const h = await startInventory({ users: [ANA, ELI, GEMA, CORA] });
  h.api.inventory.reports.options = { items: [ITEM], categories: [{ id: 1, name: 'Abarrotes ficticios', active: true }], suppliers: [{ id: 2, name: 'Molino ficticio', active: true }], authors: [{ id: 3, name: 'Gema Gerente' }], today: '2026-12-03' };
  const browser = h.browser();
  expect((await browser.login(user)).status).toBe(303);
  return { h, browser };
}

const text = (html: string) => dom(html).body.textContent?.replace(/\s+/g, ' ') ?? '';
const subnav = (html: string) => [...dom(html).querySelectorAll('.admin-header__subnav a')].map((link) => link.textContent);

describe('acceso (CA-1)', () => {
  it('el administrador y el gerente ven «Reportes» y cada reporte; el índice enlaza también a Por reordenar', async () => {
    for (const user of [ANA, GEMA]) {
      const { browser } = await as(user);
      for (const path of REPORT_PATHS) expect((await browser.get(path)).status, `${user.username} ${path}`).toBe(200);
      const index = await (await browser.get('/inventario/reportes')).text();
      expect(subnav(index)).toContain('Reportes');
      expect(dom(index).querySelector('.admin-header__subnav a[aria-current]')?.textContent).toBe('Reportes');
      expect([...dom(index).querySelectorAll('.report-index a')].map((link) => link.getAttribute('href'))).toEqual([...REPORT_PATHS.slice(1), '/inventario/por-reordenar']);
    }
  });

  it('Cocina y el Editor no ven el enlace y reciben 403 sin pedir datos; sin sesión, al acceso con la misma pantalla', async () => {
    for (const user of [CORA, ELI]) {
      const { h, browser } = await as(user);
      for (const path of REPORT_PATHS) {
        const res = await browser.get(`${path}?desde=2026-12-01`);
        expect(res.status, `${user.username} ${path}`).toBe(403);
        expect(text(await res.text())).not.toContain('Kardex filtrable');
      }
      expect(h.api.inventory.reports.queries).toEqual([]);
    }
    const { browser } = await as(CORA);
    expect(subnav(await (await browser.get('/inventario/existencias')).text())).not.toContain('Reportes');

    const h = await startInventory({ users: [GEMA] });
    const res = await h.browser().get('/inventario/reportes/kardex?desde=2026-12-01');
    const location = new URL(res.headers.get('location') ?? '', h.url);
    expect([res.status, location.pathname, location.searchParams.get('next')]).toEqual([303, '/acceso', '/inventario/reportes/kardex?desde=2026-12-01']);
  });
});

describe('filtros y tablas (CA-12, CA-15)', () => {
  it('Kardex filtrable: los filtros van en la URL y llegan a la API con sus nombres; tabla con caption y th; saldos del artículo', async () => {
    const { h, browser } = await as(GEMA);
    h.api.inventory.reports.responses.kardex = {
      range: { from: '2026-12-01', to: '2026-12-02' },
      lines: [
        { id: 1, documentId: 9, line: 1, itemId: ITEM.id, seq: 2, type: 'merma', typeLabel: 'Merma', quantity: '-1.500', enteredQuantity: '1.500', enteredUnit: 'kg', balanceBefore: '10.000', balanceAfter: '8.500', unitCost: '20.0000', lineTotal: '30.0000', avgCostBefore: '20.0000', avgCostAfter: '20.0000', sourceMovementId: null, recordedAt: AT, author: 'Gema Gerente', itemName: ITEM.name, baseUnit: 'kg', occurredOn: '2026-12-02', costIncomplete: false },
      ],
      page: { number: 1, size: 50, total: 1 },
      balance: { item: ITEM, opening: '10.000', closing: '8.500' },
    };
    const res = await browser.get(`/inventario/reportes/kardex?desde=2026-12-01&hasta=2026-12-02&articulo=${ITEM.id}&tipo=merma&usuario=3`);
    expect(res.status).toBe(200);
    const html = await res.text();
    const page = dom(html);
    expect(h.api.inventory.reports.queries.find((entry) => entry.path === '/reportes/kardex')?.query).toEqual({ desde: '2026-12-01', hasta: '2026-12-02', articulo: String(ITEM.id), tipo: 'merma', usuario: '3' });
    expect(page.querySelector('form[method="get"]')?.getAttribute('action')).toBe('/inventario/reportes/kardex');
    expect(page.querySelector<HTMLSelectElement>('select[name="tipo"]')?.value).toBe('merma');
    expect(page.querySelector('.report-table caption')?.textContent).toContain('del 01/12/2026 al 02/12/2026');
    expect([...page.querySelectorAll('.report-table thead th')].every((th) => th.getAttribute('scope') === 'col')).toBe(true);
    expect(page.querySelector('.report-table tbody th')?.getAttribute('scope')).toBe('row');
    expect(text(html)).toContain('$30.00');
    expect([...page.querySelectorAll('.report-balance dd')].map((dd) => dd.textContent)).toEqual(['10 kg', '8.5 kg']);
    // CA-16: la ayuda del campo de fecha usa el formato del control.
    expect(page.querySelector(`#${page.querySelector('input[name="desde"]')?.getAttribute('aria-describedby')}`)?.textContent).toBe('Formato dd/mm/aaaa.');
  });

  it('un filtro inválido muestra el error en su campo y ningún dato (422)', async () => {
    const { browser } = await as(GEMA);
    const res = await browser.get('/inventario/reportes/compras?desde=ayer&proveedor=2');
    expect(res.status).toBe(422);
    const page = dom(await res.text());
    const field = page.querySelector('input[name="desde"]');
    expect(field?.getAttribute('aria-invalid')).toBe('true');
    expect(page.querySelector(`#${field?.id}-error`)?.textContent).toContain('Escribe una fecha válida.');
    expect(page.querySelector<HTMLSelectElement>('select[name="proveedor"]')?.value).toBe('2');
    expect(page.querySelector('.report-table')).toBeNull();
    expect(page.body.textContent).toContain('Revisa los filtros: no se muestran datos.');

    // Precios: sin artículo, solo el formulario; uno que no existe, error en su campo.
    expect(text(await (await browser.get('/inventario/reportes/precios')).text())).toContain('Elige un artículo para ver la evolución de su precio de compra.');
    const missing = await browser.get('/inventario/reportes/precios?articulo=999');
    expect(missing.status).toBe(422);
    expect(dom(await missing.text()).querySelector('select[name="articulo"]')?.getAttribute('aria-invalid')).toBe('true');
  });

  it('valorización: detalle y subtotales por categoría y por tipo, con «Sin costo» en texto', async () => {
    const { h, browser } = await as(ANA);
    h.api.inventory.reports.responses.valuation = {
      date: '2026-11-30',
      today: '2026-12-03',
      entries: [
        { item: ITEM, categoryName: 'Abarrotes ficticios', quantity: '15.000', avgCost: '21.6667', value: '325.00', negative: false, noCost: false },
        { item: { ...ITEM, id: 42, name: 'Sal ficticia' }, categoryName: 'Abarrotes ficticios', quantity: '1.000', avgCost: null, value: null, negative: false, noCost: true },
      ],
      byCategory: [{ key: '1', name: 'Abarrotes ficticios', count: 2, positiveValue: '325.00', negativeValue: '0.00', noCostCount: 1 }],
      byType: [{ key: 'insumo', name: 'insumo', count: 2, positiveValue: '325.00', negativeValue: '0.00', noCostCount: 1 }],
      totals: { positiveValue: '325.00', negativeValue: '0.00', noCostCount: 1 },
      page: { number: 1, size: 50, total: 2 },
    };
    const html = await (await browser.get('/inventario/reportes/valorizacion?fecha=2026-11-30')).text();
    const page = dom(html);
    expect(h.api.inventory.reports.queries.at(-1)?.query).toEqual({ fecha: '2026-11-30' });
    expect([...page.querySelectorAll('.report-table caption')].map((caption) => caption.textContent)).toEqual([
      'Valor al cierre del 30/11/2026: subtotales por categoría',
      'Valor al cierre del 30/11/2026 por tipo de artículo',
      'Valor al cierre del 30/11/2026: detalle por artículo',
    ]);
    expect(text(html)).toContain('Sin costo');
    expect(page.querySelector('.report-table tfoot')?.textContent?.replace(/\s+/g, ' ')).toContain('$325.00');
  });
});

describe('API caída (CA-17)', () => {
  it('503 con el mensaje común, sin detalles internos', async () => {
    const { h, browser } = await as(GEMA);
    h.api.inventory.reports.unavailableNext = true;
    const busy = await browser.get('/inventario/reportes/valorizacion');
    expect([busy.status, text(await busy.text()).includes('Servicio no disponible.')]).toEqual([503, true]);
    h.api.mode = 'down';
    for (const path of REPORT_PATHS.slice(1)) {
      const res = await browser.get(path);
      const body = text(await res.text());
      expect([res.status, body.includes('Servicio no disponible.'), body.includes('DATABASE')], path).toEqual([503, true, false]);
    }
  });
});
