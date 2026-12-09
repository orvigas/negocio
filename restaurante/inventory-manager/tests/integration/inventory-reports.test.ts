import { describe, expect, it } from 'vitest';

import type { DoubleUser } from '../support/api-double.ts';
import { ANA, CORA, ELI, GEMA, dom, formFields, startInventory } from '../support/browser.ts';

/**
 * Reportes del inventario en el admin (REQ-F-053, PR 1) contra el doble de /api/v1/admin/inventario/reportes,
 * sin JavaScript: acceso por rol y enlace «Reportes» (CA-1), filtros en la URL con los nombres de la API, errores
 * en su campo sin datos (CA-12), tablas con `caption` y `th` (CA-15) y 503 con la API caída (CA-17). Los cálculos
 * están en api/tests. Datos ficticios.
 */

const REPORT_PATHS = ['/inventario/reportes', '/inventario/reportes/kardex', '/inventario/reportes/valorizacion', '/inventario/reportes/compras', '/inventario/reportes/precios', '/inventario/reportes/mermas', '/inventario/reportes/consumo', '/inventario/reportes/escandallos'];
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

  it('sin las listas de los filtros, los datos se muestran con un aviso y el filtro aplicado se conserva al reenviar (REQ-F-055, R-2)', async () => {
    const { h, browser } = await as(GEMA);
    h.api.inventory.reports.optionsUnavailable = true;
    for (const [path, name, label] of [
      [`/inventario/reportes/kardex?desde=2026-12-01&articulo=${ITEM.id}`, 'articulo', 'Artículo elegido'],
      ['/inventario/reportes/compras?desde=2026-12-01&proveedor=2', 'proveedor', 'Proveedor elegido'],
    ] as const) {
      const res = await browser.get(path);
      expect(res.status, path).toBe(200);
      const html = await res.text();
      const page = dom(html);
      expect(page.body.textContent, path).toContain('No se pudieron cargar las listas de los filtros.');
      const select = page.querySelector<HTMLSelectElement>(`select[name="${name}"]`);
      expect([select?.value, select?.selectedOptions[0]?.textContent], path).toEqual([new URL(path, h.url).searchParams.get(name), label]);
      // «Filtrar» sin cambiar nada: el formulario reenviado conserva el filtro.
      const again = new URLSearchParams(formFields(html, 'form[method="get"]'));
      expect(again.get(name), path).toBe(new URL(path, h.url).searchParams.get(name));
      expect((await browser.get(`${new URL(path, h.url).pathname}?${again.toString()}`)).status, path).toBe(200);
      expect(h.api.inventory.reports.queries.filter((entry) => entry.path !== '/reportes/opciones').at(-1)?.query[name], path).toBe(new URL(path, h.url).searchParams.get(name));
    }
    // CA-3: un filtro no aplicado se queda en «Todos».
    const page = dom(await (await browser.get('/inventario/reportes/compras?desde=2026-12-01&proveedor=2')).text());
    expect(page.querySelector<HTMLSelectElement>('select[name="articulo"]')?.value).toBe('');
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

describe('mermas y consumo (REQ-F-053, PR 2)', () => {
  const amount = (quantity: string, value: string, noCostLines = 0) => ({ quantity, value, noCostLines });

  it('mermas: filtros con sus nombres en la API, filas por motivo con enlace al Kardex, subtotales por motivo y «Sin costo» en texto', async () => {
    const { h, browser } = await as(GEMA);
    h.api.inventory.reports.responses.waste = {
      range: { from: '2026-11-01', to: '2026-11-30' },
      rows: [
        { reason: 'caducidad', item: ITEM, ...amount('1.500', '30.00') },
        { reason: 'derrame', item: ITEM, ...amount('0.250', '5.00', 1) },
        { reason: 'otro', item: { ...ITEM, id: 51, name: 'Sal sin costo' }, quantity: '1.000', value: null, noCostLines: 1 },
      ],
      byReason: [
        { reason: 'caducidad', count: 1, value: '30.00', noCostLines: 0 },
        { reason: 'derrame', count: 1, value: '5.00', noCostLines: 1 },
        { reason: 'otro', count: 1, value: null, noCostLines: 1 },
      ],
      byItem: [{ item: ITEM, value: '35.00', noCostLines: 1 }],
      total: { value: '35.00', noCostLines: 2 },
    };
    const res = await browser.get(`/inventario/reportes/mermas?desde=2026-11-01&hasta=2026-11-30&motivo=caducidad&categoria=1&usuario=3&articulo=${ITEM.id}`);
    expect(res.status).toBe(200);
    const html = await res.text();
    const page = dom(html);
    expect(h.api.inventory.reports.queries.find((entry) => entry.path === '/reportes/mermas')?.query).toEqual({ desde: '2026-11-01', hasta: '2026-11-30', articulo: String(ITEM.id), categoria: '1', motivo: 'caducidad', usuario: '3' });
    expect(page.querySelector<HTMLSelectElement>('select[name="motivo"]')?.value).toBe('caducidad');
    expect([...page.querySelectorAll('.report-table caption')].map((caption) => caption.textContent)).toEqual(['Subtotales de las mermas por motivo', 'Mermas con fecha del hecho del 01/11/2026 al 30/11/2026, por motivo y artículo']);
    expect(page.querySelector('a[href^="/inventario/reportes/kardex?"]')?.getAttribute('href')).toBe(`/inventario/reportes/kardex?desde=2026-11-01&hasta=2026-11-30&articulo=${ITEM.id}&tipo=merma`);
    expect(text(html)).toContain('1 línea sin costo');
    expect(text(html)).toContain('Derrame');
    // RN-T5-5 (DEF-003): una fila cuyas líneas son todas sin costo dice «Sin costo», nunca $0.00.
    const sal = [...page.querySelectorAll('.report-table tbody tr')].find((tr) => tr.textContent?.includes('Sal sin costo'));
    expect(sal?.textContent).toContain('Sin costo');
    expect(html).not.toContain('$0.00');
  });

  it('consumo: columnas por tipo, venta sin datos, diferencias con signo y la nota de un insumo que no lleva existencias', async () => {
    const { h, browser } = await as(ANA);
    h.api.inventory.reports.responses.consumption = {
      range: { from: '2026-11-01', to: '2026-11-30' },
      rows: [
        { item: { ...ITEM, id: 50, name: 'Gas ficticio', inventoriable: false }, production: amount('0.000', '0.00'), waste: amount('0.000', '0.00'), internalUse: amount('0.000', '0.00'), differences: amount('0.000', '0.00'), sale: amount('0.000', '0.00'), total: amount('0.000', '0.00') },
        { item: { ...ITEM, id: 52, name: 'Sal sin costo', inventoriable: true }, production: amount('0.000', '0.00'), waste: { quantity: '1.000', value: null, noCostLines: 1 }, internalUse: amount('0.000', '0.00'), differences: amount('0.000', '0.00'), sale: amount('0.000', '0.00'), total: { quantity: '1.000', value: null, noCostLines: 1 } },
        { item: { ...ITEM, inventoriable: true }, production: amount('3.000', '60.00'), waste: amount('1.000', '20.00'), internalUse: amount('0.500', '10.00'), differences: amount('-0.500', '-10.00'), sale: amount('2.000', '40.00'), total: amount('6.500', '130.00') },
      ],
      // El pie suma «Sal sin costo»: la merma y el total llevan su línea sin costo junto al importe (DEF-004).
      totals: { production: amount('3.000', '60.00'), waste: amount('2.000', '20.00', 1), internalUse: { quantity: '0.000', value: null, noCostLines: 1 }, sale: amount('2.000', '40.00'), differences: amount('-0.500', '-10.00'), total: amount('7.500', '130.00', 1) },
    };
    const res = await browser.get('/inventario/reportes/consumo?desde=2026-11-01&hasta=2026-11-30&categoria=1');
    expect(res.status).toBe(200);
    const html = await res.text();
    const page = dom(html);
    expect(h.api.inventory.reports.queries.find((entry) => entry.path === '/reportes/consumo')?.query).toEqual({ desde: '2026-11-01', hasta: '2026-11-30', categoria: '1' });
    expect([...page.querySelectorAll('.report-table thead th')].map((th) => th.textContent)).toEqual(['Insumo clave', 'Producción', 'Merma', 'Consumo interno', 'Venta', 'Total de consumo', 'Diferencias (ajuste y conteo)']);
    const masa = [...page.querySelectorAll('.report-table tbody tr')].at(2);
    const sal = [...page.querySelectorAll('.report-table tbody tr')].at(1)?.querySelectorAll('td');
    // Celdas: producción, merma, consumo interno, venta, total y diferencias. La merma y el total, todo sin costo.
    expect([sal?.[1]?.textContent?.includes('Sin costo'), sal?.[1]?.textContent?.includes('$0.00'), sal?.[4]?.textContent?.includes('Sin costo'), sal?.[4]?.textContent?.includes('$0.00')]).toEqual([true, false, true, false]);
    // Venta (REQ-F-056, CA-15): la columna se llena y entra en el total.
    expect(masa?.querySelectorAll('td')[3]?.textContent?.replace(/\s+/g, ' ')).toContain('$40.00');
    expect(masa?.textContent).not.toContain('Sin datos');
    expect(masa?.textContent?.replace(/\s+/g, ' ')).toContain('−0.5 kg');
    expect(text(html)).toContain('No lleva existencias: su consumo es 0.');
    const foot = [...page.querySelectorAll('.report-table tfoot th, .report-table tfoot td')].map((td) => td.textContent?.replace(/\s+/g, ' ').trim());
    // Pie: rótulo, producción, merma, consumo interno, venta, total y diferencias (REQ-F-055, R-1).
    expect(foot[2]).toContain('$20.00');
    expect(foot[2]).toContain('1 línea sin costo');
    expect(foot[3]).toContain('Sin costo');
    expect(foot[3]).not.toContain('línea');
    expect(foot[4]).toContain('$40.00');
    expect(foot[5]).toContain('$130.00');
    expect(foot[5]).toContain('1 línea sin costo');
    expect(foot[6]).not.toContain('sin costo');
  });

  it('un filtro inválido muestra el error en su campo y ningún dato (422)', async () => {
    const { browser } = await as(GEMA);
    for (const path of ['/inventario/reportes/mermas?hasta=ayer', '/inventario/reportes/consumo?hasta=ayer']) {
      const res = await browser.get(path);
      expect(res.status, path).toBe(422);
      const page = dom(await res.text());
      expect(page.querySelector('input[name="hasta"]')?.getAttribute('aria-invalid'), path).toBe('true');
      expect(page.querySelector('.report-table'), path).toBeNull();
    }
  });
});

describe('escandallos (REQ-F-053, PR 3)', () => {
  const TACO = { id: 60, name: 'Taco ficticio', kind: 'simple' as const, type: 'compuesto' as const, baseUnit: 'pza' as const, active: true };
  const version = { id: 7, number: 1, validFrom: '2026-11-03T18:00:00.000Z' };

  it('lista: fecha y tipo llegan a la API; costo total, rendimiento y costo por unidad con 4 decimales; «Sin costo» con cuántos faltan; enlace al detalle con la fecha', async () => {
    const { h, browser } = await as(GEMA);
    h.api.inventory.reports.responses.costSheets = {
      date: '2026-11-10',
      type: 'compuesto',
      entries: [
        { item: { ...TACO, id: 61, name: 'Quesadilla ficticia' }, version, yieldQuantity: '1.000', total: null, unitCost: null, missing: [{ itemId: 9, name: 'Salsa ficticia', path: ['Quesadilla ficticia', 'Salsa ficticia'] }] },
        { item: TACO, version, yieldQuantity: '1.000', total: '2.5000', unitCost: '2.5000', missing: [] },
      ],
      page: { number: 1, size: 50, total: 2 },
    };
    const res = await browser.get('/inventario/reportes/escandallos?fecha=2026-11-10&tipo=intermedio');
    expect(res.status).toBe(200);
    const html = await res.text();
    const page = dom(html);
    expect(h.api.inventory.reports.queries.find((entry) => entry.path === '/reportes/escandallos')?.query).toEqual({ fecha: '2026-11-10', tipo: 'intermedio' });
    expect(page.querySelector('.report-table caption')?.textContent).toBe('Escandallos de los Compuestos al cierre del 10/11/2026');
    const rows = [...page.querySelectorAll('.report-table tbody tr')].map((tr) => tr.textContent?.replace(/\s+/g, ' ').trim());
    expect(rows[0]).toContain('Sin costo (falta 1)');
    expect(rows[1]).toContain('$2.5000 por pza');
    expect(page.querySelector(`a[href^="/inventario/reportes/escandallos/${TACO.id}"]`)?.getAttribute('href')).toBe(`/inventario/reportes/escandallos/${TACO.id}?fecha=2026-11-10`);
    expect(page.querySelector('input[name="fecha"]')?.getAttribute('max')).toBe('2026-12-03');
  });

  it('detalle: por ingrediente con fuente; los que impiden el costo; sin receta en esa fecha lo dice; un artículo sin escandallo da 404', async () => {
    const { h, browser } = await as(ANA);
    h.api.inventory.reports.responses.costSheet.set(TACO.id, {
      date: null,
      item: TACO,
      current: {
        version,
        yieldQuantity: '1.000',
        total: null,
        unitCost: null,
        missing: [{ itemId: 9, name: 'Salsa ficticia', path: ['Taco ficticio', 'Salsa ficticia'] }],
        lines: [
          { ingredient: ITEM, grossQuantity: '0.100', unitCost: '20.0000', source: 'cpp', cost: '2.0000' },
          { ingredient: { ...ITEM, id: 9, name: 'Salsa ficticia' }, grossQuantity: '0.050', unitCost: null, source: 'sin_costo', cost: null },
        ],
      },
    });
    h.api.inventory.reports.responses.costSheet.set(62, { date: '2026-11-10', item: { ...TACO, id: 62, name: 'Torta ficticia' }, current: null });
    const res = await browser.get(`/inventario/reportes/escandallos/${TACO.id}`);
    expect(res.status).toBe(200);
    const html = await res.text();
    const rows = [...dom(html).querySelectorAll('.report-table tbody tr')].map((tr) => tr.textContent?.replace(/\s+/g, ' ').trim());
    expect(rows[0]).toContain('CPP');
    expect(rows[0]).toContain('$2.0000');
    expect(rows[1]).toContain('Sin costo');
    expect(text(html)).toContain('Sin costo: falta el costo de 1 ingrediente.');
    expect(text(html)).toContain('Salsa ficticia (en Taco ficticio → Salsa ficticia)');
    expect(text(await (await browser.get('/inventario/reportes/escandallos/62?fecha=2026-11-10')).text())).toContain('Torta ficticia no tenía receta vigente al cierre del 10/11/2026.');
    expect((await browser.get('/inventario/reportes/escandallos/99')).status).toBe(404);
    expect((await browser.get('/inventario/reportes/escandallos/abc')).status).toBe(404);
    expect((await browser.get(`/inventario/reportes/escandallos/${TACO.id}?fecha=ayer`)).status).toBe(422);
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
