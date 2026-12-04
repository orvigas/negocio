import { describe, expect, it } from 'vitest';

import {
  inventoryCategoryResponseSchema,
  inventoryItemDetailResponseSchema,
  inventoryItemResponseSchema,
  itemKardexResponseSchema,
  kardexDocumentDetailKitchenResponseSchema,
  kardexDocumentDetailResponseSchema,
  kardexDocumentListKitchenResponseSchema,
  kardexDocumentListResponseSchema,
  kardexDocumentWriteKitchenResponseSchema,
  kardexDocumentWriteResponseSchema,
  kardexOptionsKitchenResponseSchema,
  kardexOptionsResponseSchema,
  kardexReversalPreviewResponseSchema,
  kardexReportResponseSchema,
  priceHistoryResponseSchema,
  purchaseReportResponseSchema,
  reportOptionsResponseSchema,
  valuationReportResponseSchema,
  wasteReportResponseSchema,
  costSheetListResponseSchema,
  consumptionReportResponseSchema,
  inventoryCountApplyResponseSchema,
  inventoryCountDetailResponseSchema,
  inventoryCountResponseSchema,
  inventoryCountSheetResponseSchema,
  productionPreviewKitchenResponseSchema,
  productionPreviewResponseSchema,
  recipeDetailKitchenResponseSchema,
  recipeListKitchenResponseSchema,
  reorderResponseSchema,
  reorderSummaryResponseSchema,
  stockKitchenResponseSchema,
  stockResponseSchema,
  supplierDetailResponseSchema,
  supplierListResponseSchema,
  supplierResponseSchema,
  validationErrorSchema,
} from '@restaurante/contracts';

import { ADMIN, KITCHEN, MANAGER, MOLOTES_EDITOR, call, session, startAdmin, type AdminHarness, type Session } from '../support/admin.ts';

/**
 * Proveedores, Kardex y existencias en `/api/v1/admin/inventario` (REQ-F-051, T3), en proceso con el
 * store en memoria: permisos (CA-21), CSRF, contrato de las respuestas (decimales como texto), códigos
 * de error propios (409, 422 por línea y 503), idempotencia persistente de los documentos (CA-12) y
 * la existencia en la ficha (RF-10). Las reglas se prueban en `inventory-kardex.test.ts` y la base en
 * `prisma-inventory-kardex.test.ts`. Datos ficticios.
 */

const I = '/api/v1/admin/inventario';
const TODAY = '2026-10-26';
const KEY = 'envio-de-compra-0000000001';

async function catalog(h: AdminHarness, auth: Session) {
  const res = await call(h.url, `${I}/categorias`, auth, { method: 'POST', body: { name: 'Abarrotes' } });
  const categoryId = inventoryCategoryResponseSchema.parse(await res.json()).category.id;
  const create = async (body: Record<string, unknown>) => {
    const created = await call(h.url, `${I}/articulos`, auth, { method: 'POST', body: { categoryId, ...body } });
    expect(created.status).toBe(201);
    return inventoryItemResponseSchema.parse(await created.json()).item;
  };
  const masa = await create({ type: 'insumo', name: 'Masa ficticia', baseUnit: 'kg', units: [{ name: 'bulto', factor: '25' }] });
  const taco = await create({ type: 'compuesto', name: 'Taco ficticio', baseUnit: 'pza' });
  return { categoryId, masa, taco };
}

const purchaseBody = (itemId: number, quantity = '2', amount = '1000.00', unit = 'bulto') => ({ occurredOn: TODAY, lines: [{ itemId, quantity, unit, amount }] });

async function post(h: AdminHarness, auth: Session, path: string, body: unknown, headers: Record<string, string> = {}) {
  const res = await call(h.url, path, auth, { method: 'POST', body, headers });
  return { res, json: (await res.json()) as unknown };
}

describe('acceso (CA-21)', () => {
  const ROUTES = [
    { method: 'GET', path: `${I}/proveedores` },
    { method: 'GET', path: `${I}/proveedores/1` },
    { method: 'POST', path: `${I}/proveedores`, body: { name: 'Molino' } },
    { method: 'PUT', path: `${I}/proveedores/1`, body: { version: 1, name: 'Molino' } },
    { method: 'POST', path: `${I}/proveedores/1/desactivar`, body: { version: 1 } },
    { method: 'POST', path: `${I}/proveedores/1/reactivar`, body: { version: 1 } },
    { method: 'GET', path: `${I}/kardex/opciones` },
    { method: 'GET', path: `${I}/existencias` },
    { method: 'GET', path: `${I}/documentos` },
    { method: 'GET', path: `${I}/documentos/1` },
    { method: 'POST', path: `${I}/documentos/saldo-inicial`, body: { occurredOn: TODAY, lines: [] } },
    { method: 'POST', path: `${I}/documentos/compras`, body: purchaseBody(1) },
    { method: 'POST', path: `${I}/documentos/ajustes`, body: { occurredOn: TODAY, reason: 'otro', lines: [] } },
    { method: 'POST', path: `${I}/documentos/1/devoluciones`, body: { occurredOn: TODAY, lines: [] } },
    { method: 'GET', path: `${I}/documentos/1/reversion` },
    { method: 'POST', path: `${I}/documentos/1/reversion`, body: { reason: 'x' } },
    { method: 'GET', path: `${I}/articulos/1/kardex` },
    // REQ-F-052: lote, merma y consumo interno (el editor no entra; Cocina sí, con `operate`).
    { method: 'POST', path: `${I}/documentos/produccion/vista-previa`, body: { itemId: 1, batches: '1', actualQuantity: '1', occurredOn: TODAY } },
    { method: 'POST', path: `${I}/documentos/produccion`, body: { itemId: 1, recipeVersionId: 1, batches: '1', actualQuantity: '1', occurredOn: TODAY } },
    { method: 'POST', path: `${I}/documentos/mermas`, body: { occurredOn: TODAY, reason: 'caducidad', lines: [] } },
    { method: 'POST', path: `${I}/documentos/consumo-interno`, body: { occurredOn: TODAY, reason: 'prueba', lines: [] } },
    // DEF-003: con un id que no es numérico, el acceso se comprueba antes que el 404.
    { method: 'POST', path: `${I}/documentos/abc/devoluciones`, body: { occurredOn: TODAY, lines: [] } },
    { method: 'POST', path: `${I}/documentos/abc/reversion`, body: { reason: 'x' } },
  ];

  it('editor: 403 FORBIDDEN_ROLE en lectura y escritura; sin sesión, 401; sin CSRF, 403; y no se escribe nada', async () => {
    const h = await startAdmin({ users: [MOLOTES_EDITOR, MANAGER] });
    const eli = await session(h.url, MOLOTES_EDITOR);
    const gema = await session(h.url, MANAGER);
    for (const route of ROUTES) {
      const forbidden = await call(h.url, route.path, eli, { method: route.method, body: route.body });
      expect(forbidden.status, `${route.method} ${route.path}`).toBe(403);
      expect((await forbidden.json()).error.code).toBe('FORBIDDEN_ROLE');
      const anonymous = await call(h.url, route.path, null, { method: route.method, body: route.body });
      expect(anonymous.status, `${route.method} ${route.path}`).toBe(401);
      if (route.method !== 'GET') {
        const noCsrf = await call(h.url, route.path, gema, { method: route.method, body: route.body, csrf: null });
        expect(noCsrf.status, `${route.method} ${route.path}`).toBe(403);
        expect((await noCsrf.json()).error.code).toBe('CSRF_INVALID');
      }
    }
    expect(h.inventoryStore.state.documents).toHaveLength(0);
    expect(h.inventoryStore.state.suppliers).toHaveLength(0);
  });

  it('el gerente y el administrador usan todas las lecturas', async () => {
    const h = await startAdmin({ users: [ADMIN, MANAGER] });
    for (const user of [ADMIN, MANAGER]) {
      const auth = await session(h.url, user);
      for (const path of [`${I}/proveedores`, `${I}/kardex/opciones`, `${I}/existencias`, `${I}/documentos`]) expect((await call(h.url, path, auth)).status, path).toBe(200);
    }
  });
});

describe('proveedores (RF-1, CA-22)', () => {
  it('alta, lista, ficha con historial, conflicto de versión con quién guardó y reactivación con el nombre en uso', async () => {
    const h = await startAdmin({ users: [ADMIN, MANAGER] });
    const gema = await session(h.url, MANAGER);
    const ana = await session(h.url, ADMIN);
    const created = await post(h, gema, `${I}/proveedores`, { name: 'Molino ficticio', contact: 'ventas@molino.example' });
    expect(created.res.status).toBe(201);
    const molino = supplierResponseSchema.parse(created.json).supplier;
    expect(molino).toMatchObject({ name: 'Molino ficticio', contact: 'ventas@molino.example', active: true, version: 1 });

    const duplicated = await post(h, gema, `${I}/proveedores`, { name: 'MOLINO FICTICIO' });
    expect(duplicated.res.status).toBe(422);
    expect(validationErrorSchema.parse(duplicated.json).error.fields).toEqual({ name: 'Ya hay un proveedor activo con ese nombre.' });
    const badContact = await post(h, gema, `${I}/proveedores`, { name: 'Otro', contact: 'Calle 1' });
    expect(Object.keys(validationErrorSchema.parse(badContact.json).error.fields ?? {})).toEqual(['contact']);

    expect((await call(h.url, `${I}/proveedores/${molino.id}`, ana, { method: 'PUT', body: { version: 1, name: 'Molino ficticio SA', contact: null } })).status).toBe(200);
    const conflict = await call(h.url, `${I}/proveedores/${molino.id}`, gema, { method: 'PUT', body: { version: 1, name: 'Molino ficticio 2' } });
    expect(conflict.status).toBe(409);
    expect((await conflict.json()).error).toMatchObject({ code: 'SUPPLIER_VERSION_CONFLICT', current: { id: molino.id, version: 2, updatedBy: 'Ana Admin' } });

    expect((await post(h, gema, `${I}/proveedores/${molino.id}/desactivar`, { version: 2 })).res.status).toBe(200);
    expect((await post(h, gema, `${I}/proveedores`, { name: 'Molino ficticio SA' })).res.status).toBe(201);
    const reactivate = await post(h, gema, `${I}/proveedores/${molino.id}/reactivar`, { version: 3 });
    expect(reactivate.res.status).toBe(422);

    const list = supplierListResponseSchema.parse(await (await call(h.url, `${I}/proveedores?estado=all&q=molino`, gema)).json());
    expect(list.suppliers.map((s) => [s.name, s.active])).toEqual([
      ['Molino ficticio SA', false],
      ['Molino ficticio SA', true],
    ]);
    const detail = supplierDetailResponseSchema.parse(await (await call(h.url, `${I}/proveedores/${molino.id}`, gema)).json());
    expect(detail.history.map((entry) => entry.action)).toEqual(['deactivate', 'update', 'create']);
    const badFilter = await call(h.url, `${I}/proveedores?estado=borrados`, gema);
    expect(validationErrorSchema.parse(await badFilter.json()).error.fields).toHaveProperty('estado');
    expect((await call(h.url, `${I}/proveedores/999`, gema)).status).toBe(404);
  });
});

describe('documentos (RF-2 a RF-6, RF-9)', () => {
  it('compra: 201 con decimales como texto; mismo envío, 200 y un solo documento; otra clave con otros datos, 422 (CA-12)', async () => {
    const h = await startAdmin({ users: [MANAGER] });
    const gema = await session(h.url, MANAGER);
    const { masa } = await catalog(h, gema);
    const first = await post(h, gema, `${I}/documentos/compras`, purchaseBody(masa.id), { 'Idempotency-Key': KEY });
    expect(first.res.status).toBe(201);
    expect(first.res.headers.get('location')).toMatch(/\/documentos\/\d+$/);
    const document = kardexDocumentWriteResponseSchema.parse(first.json).document;
    expect(document).toMatchObject({ type: 'compra', typeLabel: 'Compra', occurredOn: TODAY, totalCost: '1000.0000', costBasis: 'con_iva', author: 'Gema Gerente' });

    const again = await post(h, gema, `${I}/documentos/compras`, purchaseBody(masa.id), { 'Idempotency-Key': KEY });
    expect(again.res.status).toBe(200);
    expect(kardexDocumentWriteResponseSchema.parse(again.json)).toMatchObject({ replayed: true, document: { id: document.id } });
    const reused = await post(h, gema, `${I}/documentos/compras`, purchaseBody(masa.id, '3'), { 'Idempotency-Key': KEY });
    expect(reused.res.status).toBe(422);
    expect((reused.json as { error: { code: string } }).error.code).toBe('IDEMPOTENCY_KEY_REUSED');
    expect(h.inventoryStore.state.documents).toHaveLength(1);

    const detail = kardexDocumentDetailResponseSchema.parse(await (await call(h.url, `${I}/documentos/${document.id}`, gema)).json());
    expect(detail.lines.map((l) => [l.itemName, l.quantity, l.enteredQuantity, l.enteredUnit, l.unitCost, l.avgCostAfter, l.returnable])).toEqual([['Masa ficticia', '50.000', '2.000', 'bulto', '20.0000', '20.0000', '50.000']]);
    const ficha = inventoryItemDetailResponseSchema.parse(await (await call(h.url, `${I}/articulos/${masa.id}`, gema)).json());
    expect(ficha.item.stock).toEqual({ quantity: '50.000', avgCost: '20.0000', lastCost: '20.0000' });
  });

  it('422 por línea con las claves del contrato, campos desconocidos y 409 propios (saldo inicial, reversión, devoluciones)', async () => {
    const h = await startAdmin({ users: [MANAGER] });
    const gema = await session(h.url, MANAGER);
    const { masa, taco } = await catalog(h, gema);
    const invalid = await post(h, gema, `${I}/documentos/compras`, { occurredOn: '2026-10-27', lines: [{ itemId: taco.id, quantity: '1,5', unit: 'pza', amount: '10' }] });
    expect(invalid.res.status).toBe(422);
    expect(validationErrorSchema.parse(invalid.json).error.fields).toEqual({ occurredOn: 'La fecha no puede ser futura.', 'lines.0.quantity': 'Usa punto decimal, no coma (p. ej. 0.5).' });
    const unknown = await post(h, gema, `${I}/documentos/compras`, { ...purchaseBody(masa.id), lines: [{ itemId: masa.id, quantity: '1', unit: 'kg', amount: '1', price: '1' }] });
    expect(validationErrorSchema.parse(unknown.json).error.fields).toEqual({ 'lines.0.price': 'Campo desconocido.' });

    const saldo = { occurredOn: TODAY, lines: [{ itemId: masa.id, quantity: '12.5', unit: 'kg', unitCost: '18.5' }] };
    expect((await post(h, gema, `${I}/documentos/saldo-inicial`, saldo)).res.status).toBe(201);
    const second = await post(h, gema, `${I}/documentos/saldo-inicial`, saldo);
    expect(second.res.status).toBe(409);
    expect((second.json as { error: unknown }).error).toMatchObject({ code: 'INITIAL_BALANCE_NOT_ALLOWED', items: [{ itemId: masa.id, name: 'Masa ficticia' }] });

    const bought = kardexDocumentWriteResponseSchema.parse((await post(h, gema, `${I}/documentos/compras`, purchaseBody(masa.id, '25', '600.00', 'kg'))).json).document;
    const lineId = kardexDocumentDetailResponseSchema.parse(await (await call(h.url, `${I}/documentos/${bought.id}`, gema)).json()).lines[0]?.id;
    const returned = await post(h, gema, `${I}/documentos/${bought.id}/devoluciones`, { occurredOn: TODAY, lines: [{ sourceMovementId: lineId, quantity: '5' }] });
    expect(returned.res.status).toBe(201);
    const returnId = kardexDocumentWriteResponseSchema.parse(returned.json).document.id;
    const blocked = await post(h, gema, `${I}/documentos/${bought.id}/reversion`, { reason: 'error' });
    expect(blocked.res.status).toBe(409);
    expect((blocked.json as { error: unknown }).error).toMatchObject({ code: 'DOCUMENT_HAS_RETURNS', returnIds: [returnId] });

    const preview = kardexReversalPreviewResponseSchema.parse(await (await call(h.url, `${I}/documentos/${returnId}/reversion`, gema)).json());
    expect(preview.lines.map((l) => [l.quantity, l.unitCost, l.negative])).toEqual([['5.000', '24.0000', false]]);
    const reversal = await post(h, gema, `${I}/documentos/${returnId}/reversion`, { reason: 'No salió' });
    expect(reversal.res.status).toBe(201);
    const reversalId = kardexDocumentWriteResponseSchema.parse(reversal.json).document.id;
    expect((await post(h, gema, `${I}/documentos/${returnId}/reversion`, { reason: 'otra' })).json).toMatchObject({ error: { code: 'ALREADY_REVERSED' } });
    expect((await post(h, gema, `${I}/documentos/${reversalId}/reversion`, { reason: 'otra' })).json).toMatchObject({ error: { code: 'REVERSAL_NOT_REVERSIBLE' } });
    expect((await post(h, gema, `${I}/documentos/${reversalId}/devoluciones`, { occurredOn: TODAY, lines: [{ sourceMovementId: 1, quantity: '1' }] })).json).toMatchObject({ error: { code: 'DOCUMENT_NOT_RETURNABLE' } });
    expect((await call(h.url, `${I}/documentos/999`, gema)).status).toBe(404);
  });

  it('DEF-001: un valor que no cabe en sus columnas es 422 en el campo, no 503', async () => {
    const h = await startAdmin({ users: [MANAGER] });
    const gema = await session(h.url, MANAGER);
    const { masa } = await catalog(h, gema);
    const huge = await post(h, gema, `${I}/documentos/saldo-inicial`, { occurredOn: TODAY, lines: [{ itemId: masa.id, quantity: '9999999999.999', unit: 'kg', unitCost: '99999999999.9999' }] });
    expect(huge.res.status).toBe(422);
    expect(validationErrorSchema.parse(huge.json).error.fields).toHaveProperty(['lines.0.quantity']);
  });

  it('503 INVENTORY_BUSY si otra escritura retiene el bloqueo: no se escribe nada', async () => {
    const h = await startAdmin({ users: [MANAGER] });
    const gema = await session(h.url, MANAGER);
    const { masa } = await catalog(h, gema);
    h.inventoryStore.failNext(1, 'busy');
    const busy = await post(h, gema, `${I}/documentos/compras`, purchaseBody(masa.id));
    expect(busy.res.status).toBe(503);
    expect((busy.json as { error: { code: string } }).error.code).toBe('INVENTORY_BUSY');
    expect(h.inventoryStore.state.documents).toHaveLength(0);
  });
});

describe('lecturas (RF-7, RF-8, RF-9)', () => {
  it('existencias con totales y filtros en español, lista de documentos, Kardex paginado y opciones de los formularios', async () => {
    const h = await startAdmin({ users: [MANAGER] });
    const gema = await session(h.url, MANAGER);
    const { masa, taco, categoryId } = await catalog(h, gema);
    // OBS-27: la compra lleva una fecha del hecho distinta de la de registro (2026-10-26).
    await post(h, gema, `${I}/documentos/compras`, { ...purchaseBody(masa.id), occurredOn: '2026-10-20' });
    await post(h, gema, `${I}/documentos/ajustes`, { occurredOn: TODAY, reason: 'error_captura', lines: [{ itemId: masa.id, direction: 'salida', quantity: '60', unit: 'kg' }] });

    const stock = stockResponseSchema.parse(await (await call(h.url, `${I}/existencias?estado=negativos`, gema)).json());
    expect(stock.entries.map((e) => [e.item.name, e.quantity, e.avgCost, e.value, e.negative])).toEqual([['Masa ficticia', '-10.000', '20.0000', '-200.00', true]]);
    expect(stock.totals).toEqual({ positiveValue: '0.00', negativeValue: '-200.00', noCostCount: 0 });
    const badStock = await call(h.url, `${I}/existencias?estado=raro&pagina=0`, gema);
    expect(Object.keys(validationErrorSchema.parse(await badStock.json()).error.fields ?? {}).sort()).toEqual(['estado']);

    const documents = kardexDocumentListResponseSchema.parse(await (await call(h.url, `${I}/documentos?tipo=compra`, gema)).json());
    expect(documents.documents.map((d) => d.type)).toEqual(['compra']);
    const badDocs = await call(h.url, `${I}/documentos?pagina=0`, gema);
    expect(validationErrorSchema.parse(await badDocs.json()).error.fields).toHaveProperty('pagina');

    // DEF-004 (RN-T3-1): un Compuesto y un no inventariable no llevan existencias: la ficha y su Kardex dan `stock: null`.
    const mano = inventoryItemResponseSchema.parse(
      (await post(h, gema, `${I}/articulos`, { categoryId, type: 'insumo', name: 'Mano de obra ficticia', baseUnit: 'hr', inventoriable: false, referenceCost: '80' })).json,
    ).item;
    for (const item of [taco, mano]) {
      expect(inventoryItemDetailResponseSchema.parse(await (await call(h.url, `${I}/articulos/${item.id}`, gema)).json()).item.stock, item.name).toBeNull();
      expect(itemKardexResponseSchema.parse(await (await call(h.url, `${I}/articulos/${item.id}/kardex`, gema)).json()).stock, item.name).toBeNull();
    }

    const kardex = itemKardexResponseSchema.parse(await (await call(h.url, `${I}/articulos/${masa.id}/kardex`, gema)).json());
    // OBS-21 y OBS-27: cada movimiento lleva la fecha del hecho de su documento (RF-8), no la de registro.
    expect(kardex.movements.map((m) => m.occurredOn)).toEqual([TODAY, '2026-10-20']);
    expect(kardex.movements.map((m) => [m.seq, m.typeLabel, m.balanceAfter])).toEqual([
      [2, 'Ajuste', '-10.000'],
      [1, 'Compra', '50.000'],
    ]);
    expect(kardex.stock).toEqual({ quantity: '-10.000', avgCost: '20.0000', lastCost: '20.0000' });
    expect((await call(h.url, `${I}/articulos/999/kardex`, gema)).status).toBe(404);

    const options = kardexOptionsResponseSchema.parse(await (await call(h.url, `${I}/kardex/opciones`, gema)).json());
    expect(options.items.map((i) => [i.name, i.avgCost, i.initialBalanceAllowed])).toEqual([['Masa ficticia', '20.0000', false]]);
    // «Hoy» en BUSINESS_TIMEZONE para la fecha del hecho de los formularios (RN-T3-3).
    expect(options.today).toBe(TODAY);
  });
});

describe('Cocina/Producción y Por reordenar (REQ-F-052)', () => {
  const WRITES_AND_MANAGER_READS = [
    { method: 'GET', path: `${I}/articulos` },
    { method: 'GET', path: `${I}/articulos/1` },
    { method: 'PUT', path: `${I}/articulos/1`, body: { version: 1, minQuantity: '1' } },
    { method: 'POST', path: `${I}/articulos`, body: { type: 'insumo', name: 'X', baseUnit: 'kg' } },
    { method: 'GET', path: `${I}/categorias` },
    { method: 'GET', path: `${I}/proveedores` },
    { method: 'POST', path: `${I}/documentos/compras`, body: purchaseBody(1) },
    { method: 'POST', path: `${I}/documentos/ajustes`, body: { occurredOn: TODAY, reason: 'otro', lines: [] } },
    { method: 'POST', path: `${I}/documentos/1/reversion`, body: { reason: 'x' } },
    { method: 'GET', path: `${I}/articulos/1/kardex` },
    { method: 'GET', path: `${I}/recetas/ingredientes` },
    { method: 'GET', path: `${I}/articulos/1/usado-en` },
    { method: 'POST', path: `${I}/articulos/1/recetas`, body: { baseVersionId: null, yieldQuantity: '1', lines: [] } },
    { method: 'POST', path: `${I}/articulos/1/recetas/cerrar`, body: { baseVersionId: 1 } },
    // REQ-F-052 (CA-18): conteos físicos.
    { method: 'GET', path: `${I}/conteos` },
    { method: 'POST', path: `${I}/conteos`, body: { categoryId: null } },
    { method: 'GET', path: `${I}/conteos/1` },
    { method: 'GET', path: `${I}/conteos/1/captura` },
    { method: 'POST', path: `${I}/conteos/1/captura`, body: { lines: [] } },
    { method: 'POST', path: `${I}/conteos/1/aplicar`, body: { lines: [] } },
    { method: 'POST', path: `${I}/conteos/1/cancelar`, body: {} },
  ];

  it('CA-18 y CA-20: Cocina recibe 403 FORBIDDEN_ROLE en el catálogo, las compras, los ajustes, la reversión y la edición de recetas, sin escribir nada', async () => {
    const h = await startAdmin({ users: [KITCHEN] });
    const cora = await session(h.url, KITCHEN);
    for (const route of WRITES_AND_MANAGER_READS) {
      const res = await call(h.url, route.path, cora, { method: route.method, body: route.body });
      expect(res.status, `${route.method} ${route.path}`).toBe(403);
      expect((await res.json()).error.code, `${route.method} ${route.path}`).toBe('FORBIDDEN_ROLE');
    }
    expect(h.inventoryStore.state.items).toHaveLength(0);
    expect(h.inventoryStore.state.documents).toHaveLength(0);
    expect(h.inventoryStore.state.counts).toHaveLength(0);
  });

  it('CA-19: Cocina consulta existencias, Por reordenar y recetas sin ningún costo; el gerente fija los umbrales y ve la lista ordenada (CA-11)', async () => {
    const h = await startAdmin({ users: [MANAGER, KITCHEN] });
    const gema = await session(h.url, MANAGER);
    const cora = await session(h.url, KITCHEN);
    const { masa, categoryId } = await catalog(h, gema);
    const sal = inventoryItemResponseSchema.parse((await post(h, gema, `${I}/articulos`, { categoryId, type: 'insumo', name: 'Sal ficticia', baseUnit: 'kg' })).json).item;
    const salsa = inventoryItemResponseSchema.parse((await post(h, gema, `${I}/articulos`, { categoryId, type: 'intermedio', name: 'Salsa ficticia', baseUnit: 'kg' })).json).item;
    await post(h, gema, `${I}/documentos/compras`, purchaseBody(masa.id)); // 50 kg a $20.

    const thresholds = (item: { id: number; name: string; version: number; baseUnit: string | null }, body: Record<string, unknown>) =>
      call(h.url, `${I}/articulos/${item.id}`, gema, { method: 'PUT', body: { version: item.version, categoryId, name: item.name, baseUnit: item.baseUnit, ...body } });
    const bad = await thresholds(sal, { minQuantity: '5', reorderPoint: '2' });
    expect(validationErrorSchema.parse(await bad.json()).error.fields).toEqual({ reorderPoint: 'El punto de reorden debe ser mayor o igual que el mínimo.' });
    const saved = inventoryItemResponseSchema.parse(await (await thresholds(sal, { minQuantity: '2', reorderPoint: '5' })).json()).item;
    expect([saved.minQuantity, saved.reorderPoint]).toEqual(['2.000', '5.000']);
    expect((await thresholds({ ...masa, version: masa.version }, { units: [{ name: 'bulto', factor: '25' }], reorderPoint: '60' })).status).toBe(200);
    await call(h.url, `${I}/articulos/${salsa.id}/recetas`, gema, { method: 'POST', body: { baseVersionId: null, yieldQuantity: '2', lines: [{ ingredientId: masa.id, quantity: '1', unit: 'kg' }] } });

    // Existencias para Cocina: sin CPP, último costo, valor, «sin costo» ni totales; con el estado y los umbrales.
    const raw = await (await call(h.url, `${I}/existencias`, cora)).json();
    const stock = stockKitchenResponseSchema.parse(raw);
    expect(JSON.stringify(raw)).not.toMatch(/avgCost|lastCost|"value"|noCost|totals|Cost/);
    expect(stock.entries.map((e) => [e.item.name, e.quantity, e.reorderStatus, e.minQuantity, e.reorderPoint])).toEqual([
      ['Masa ficticia', '50.000', 'por_reordenar', null, '60.000'],
      ['Sal ficticia', '0.000', 'critico', '2.000', '5.000'],
      ['Salsa ficticia', '0.000', null, null, null],
    ]);
    const noCost = await call(h.url, `${I}/existencias?estado=sin_costo`, cora);
    expect(noCost.status).toBe(422);
    // DEF-002 (QA del PR 1): el mensaje no le ofrece «sin costo».
    expect(validationErrorSchema.parse(await noCost.json()).error.fields).toEqual({ estado: 'Elige todos, negativos, crítico o por reordenar.' });
    expect(stockKitchenResponseSchema.parse(await (await call(h.url, `${I}/existencias?estado=critico`, cora)).json()).entries.map((e) => e.item.name)).toEqual(['Sal ficticia']);
    // El gerente sigue viendo los costos, con el estado.
    expect(stockResponseSchema.parse(await (await call(h.url, `${I}/existencias?estado=por_reordenar`, gema)).json()).entries.map((e) => [e.item.name, e.avgCost])).toEqual([['Masa ficticia', '20.0000']]);

    for (const auth of [gema, cora]) {
      const list = reorderResponseSchema.parse(await (await call(h.url, `${I}/reorden`, auth)).json());
      expect(list.entries.map((e) => [e.item.name, e.status, e.deficit])).toEqual([
        ['Sal ficticia', 'critico', '5.000'],
        ['Masa ficticia', 'por_reordenar', '10.000'],
      ]);
      expect(reorderSummaryResponseSchema.parse(await (await call(h.url, `${I}/reorden/resumen`, auth)).json())).toEqual({ critical: 1, reorder: 1 });
    }

    const recipesRaw = await (await call(h.url, `${I}/recetas`, cora)).json();
    expect(recipeListKitchenResponseSchema.parse(recipesRaw).recipes.map((r) => r.item.name)).toEqual(['Salsa ficticia']);
    const recipeRaw = await (await call(h.url, `${I}/articulos/${salsa.id}/recetas`, cora)).json();
    expect(recipeDetailKitchenResponseSchema.parse(recipeRaw).current?.version.lines.map((l) => l.grossBaseQuantity)).toEqual(['1.000']);
    expect(JSON.stringify([recipesRaw, recipeRaw])).not.toMatch(/unitCost|"cost"|"total":[^\d]|missing/); // `page.total` es un número.
  });

  it('CA-19, CA-23 y CA-9: Cocina registra lotes, mermas y consumo interno sin ver costos; solo ve los documentos de T4 y no revierte; el gerente revierte el lote', async () => {
    const h = await startAdmin({ users: [MANAGER, KITCHEN] });
    const gema = await session(h.url, MANAGER);
    const cora = await session(h.url, KITCHEN);
    const { masa, categoryId } = await catalog(h, gema);
    const bought = kardexDocumentWriteResponseSchema.parse((await post(h, gema, `${I}/documentos/compras`, purchaseBody(masa.id))).json).document; // 50 kg a $20.
    const salsa = inventoryItemResponseSchema.parse((await post(h, gema, `${I}/articulos`, { categoryId, type: 'intermedio', name: 'Salsa ficticia', baseUnit: 'kg' })).json).item;
    expect((await post(h, gema, `${I}/articulos/${salsa.id}/recetas`, { baseVersionId: null, yieldQuantity: '2', lines: [{ ingredientId: masa.id, quantity: '1', unit: 'kg' }] })).res.status).toBe(201);
    const COSTS = /unitCost|"value"|"entry"|totalCost|avgCost|lastCost|lineTotal/;

    const options = await call(h.url, `${I}/kardex/opciones`, cora);
    const optionsRaw: unknown = await options.json();
    expect(kardexOptionsKitchenResponseSchema.parse(optionsRaw).items.map((item) => item.name)).toEqual(['Masa ficticia', 'Salsa ficticia']);
    expect(JSON.stringify(optionsRaw)).not.toMatch(/referenceCost|avgCost|suppliers/);

    const lot = { itemId: salsa.id, batches: '2', actualQuantity: '3.8', occurredOn: TODAY };
    const previewRaw = (await post(h, cora, `${I}/documentos/produccion/vista-previa`, lot)).json;
    const preview = productionPreviewKitchenResponseSchema.parse(previewRaw);
    expect(JSON.stringify(previewRaw)).not.toMatch(COSTS);
    expect([preview.expectedQuantity, preview.lines.map((line) => [line.name, line.quantity, line.balanceAfter])]).toEqual(['4.000', [['Masa ficticia', '2.000', '48.000']]]);
    expect(productionPreviewResponseSchema.parse((await post(h, gema, `${I}/documentos/produccion/vista-previa`, lot)).json).entry).toEqual({ unitCost: '10.5263', value: '40.0000' });

    const key = { 'Idempotency-Key': 'lote-de-cocina-000000001' };
    const created = await post(h, cora, `${I}/documentos/produccion`, { ...lot, recipeVersionId: preview.recipeVersion.id }, key);
    expect(created.res.status).toBe(201);
    expect(JSON.stringify(created.json)).not.toMatch(COSTS);
    const produced = kardexDocumentWriteKitchenResponseSchema.parse(created.json).document;
    const again = await post(h, cora, `${I}/documentos/produccion`, { ...lot, recipeVersionId: preview.recipeVersion.id }, key);
    expect([again.res.status, kardexDocumentWriteKitchenResponseSchema.parse(again.json).replayed]).toEqual([200, true]);
    const stale = await post(h, cora, `${I}/documentos/produccion`, { ...lot, recipeVersionId: preview.recipeVersion.id + 100 });
    expect([stale.res.status, (stale.json as { error: { code: string; currentVersionId: number } }).error]).toEqual([409, expect.objectContaining({ code: 'RECIPE_VERSION_CHANGED', currentVersionId: preview.recipeVersion.id })]);

    const waste = await post(h, cora, `${I}/documentos/mermas`, { occurredOn: TODAY, reason: 'derrame', lines: [{ itemId: masa.id, quantity: '1', unit: 'kg' }] });
    expect(waste.res.status).toBe(201);
    const noNote = await post(h, cora, `${I}/documentos/consumo-interno`, { occurredOn: TODAY, reason: 'otro', lines: [{ itemId: masa.id, quantity: '1', unit: 'kg' }] });
    expect(validationErrorSchema.parse(noNote.json).error.fields).toHaveProperty('note');
    expect((await post(h, cora, `${I}/documentos/consumo-interno`, { occurredOn: TODAY, reason: 'comida_personal', lines: [{ itemId: masa.id, quantity: '0.5', unit: 'kg' }] })).res.status).toBe(201);

    // Documentos: Cocina solo ve los de T4 (no la compra), sin total; el detalle del lote, sin costos.
    const listRaw: unknown = await (await call(h.url, `${I}/documentos`, cora)).json();
    expect(kardexDocumentListKitchenResponseSchema.parse(listRaw).documents.map((d) => d.type)).toEqual(['consumo_interno', 'merma', 'produccion']);
    expect(JSON.stringify(listRaw)).not.toMatch(COSTS);
    expect((await call(h.url, `${I}/documentos?tipo=compra`, cora)).status).toBe(422);
    const detailRaw: unknown = await (await call(h.url, `${I}/documentos/${produced.id}`, cora)).json();
    const detail = kardexDocumentDetailKitchenResponseSchema.parse(detailRaw);
    expect(JSON.stringify(detailRaw)).not.toMatch(COSTS);
    expect([detail.production?.item.name, detail.production?.expectedQuantity, detail.production?.actualQuantity, detail.production?.recipeVersionNumber]).toEqual(['Salsa ficticia', '4.000', '3.800', 1]);
    const purchaseDetail = await call(h.url, `${I}/documentos/${bought.id}`, cora);
    expect([purchaseDetail.status, (await purchaseDetail.json()).error.code]).toEqual([403, 'FORBIDDEN_ROLE']);

    // CA-9: Cocina no revierte; el gerente sí, y la reversión del lote aparece en la lista de Cocina.
    for (const [method, body] of [['GET', undefined], ['POST', { reason: 'Error' }]] as const) {
      const res = await call(h.url, `${I}/documentos/${produced.id}/reversion`, cora, { method, body });
      expect(res.status, method).toBe(403);
    }
    const reversal = await post(h, gema, `${I}/documentos/${produced.id}/reversion`, { reason: 'Lote duplicado' });
    expect(reversal.res.status).toBe(201);
    const after = kardexDocumentListKitchenResponseSchema.parse(await (await call(h.url, `${I}/documentos`, cora)).json());
    expect(after.documents.map((d) => d.type)).toEqual(['reversion', 'consumo_interno', 'merma', 'produccion']);
    expect(h.inventoryStore.state.documents.filter((d) => d.type === 'produccion')).toHaveLength(1);
  });
});

describe('conteos físicos (REQ-F-052, RF-T4-4 y RN-T4-4)', () => {
  it('CA-13, CA-15 y CA-17: abrir (uno a la vez, con el id del abierto), capturar con 422 por línea, aplicar con el documento Conteo y 409 al conteo cerrado', async () => {
    const h = await startAdmin({ users: [MANAGER] });
    const ana = await session(h.url, MANAGER);
    const { categoryId, masa } = await catalog(h, ana);
    expect((await post(h, ana, `${I}/documentos/compras`, purchaseBody(masa.id, '12', '240.00', 'kg'))).res.status).toBe(201);

    const opened = await post(h, ana, `${I}/conteos`, { categoryId }, { 'Idempotency-Key': 'conteo-0000000000000001' });
    expect(opened.res.status).toBe(201);
    const count = inventoryCountResponseSchema.parse(opened.json).count;
    expect(count).toMatchObject({ status: 'abierto', category: { id: categoryId, name: 'Abarrotes' }, documentId: null });
    expect(opened.res.headers.get('location')).toBe(`${I}/conteos/${count.id}`);
    const replay = await post(h, ana, `${I}/conteos`, { categoryId }, { 'Idempotency-Key': 'conteo-0000000000000001' });
    expect([replay.res.status, inventoryCountResponseSchema.parse(replay.json).count.id]).toEqual([200, count.id]);
    const second = await post(h, ana, `${I}/conteos`, { categoryId: null });
    expect([second.res.status, second.json]).toEqual([409, { error: { code: 'COUNT_ALREADY_OPEN', message: expect.any(String) as string, countId: count.id } }]);

    const sheet = inventoryCountSheetResponseSchema.parse(await (await call(h.url, `${I}/conteos/${count.id}/captura`, ana)).json());
    expect(sheet.entries.map((entry) => [entry.item.name, entry.quantity, entry.line])).toEqual([['Masa ficticia', '12.000', null]]);
    const bad = await post(h, ana, `${I}/conteos/${count.id}/captura`, { lines: [{ itemId: masa.id, quantity: '1,5', unit: 'kg' }] });
    expect([bad.res.status, validationErrorSchema.parse(bad.json).error.fields]).toEqual([422, { 'lines.0.quantity': expect.any(String) as string }]);
    const unknown = await post(h, ana, `${I}/conteos/${count.id}/captura`, { lines: [{ itemId: masa.id, quantity: '1', unit: 'kg', cost: '1' }] });
    expect(validationErrorSchema.parse(unknown.json).error.fields).toEqual({ 'lines.0.cost': 'Campo desconocido.' });
    expect((await post(h, ana, `${I}/conteos/${count.id}/captura`, { lines: [{ itemId: masa.id, quantity: '0.4', unit: 'bulto' }] })).res.status).toBe(200);

    const detail = inventoryCountDetailResponseSchema.parse(await (await call(h.url, `${I}/conteos/${count.id}`, ana)).json());
    expect(detail.lines.map((line) => [line.item.name, line.countedQuantity, line.theoreticalQuantity, line.difference])).toEqual([['Masa ficticia', '10.000', '12.000', '-2.000']]);
    const noReason = await post(h, ana, `${I}/conteos/${count.id}/aplicar`, { lines: [] });
    expect(validationErrorSchema.parse(noReason.json).error.fields).toEqual({ 'lines.0.reason': 'Elige el motivo de la diferencia.' });
    // 500 líneas con notas de 400 caracteres con acento (unos 420 KB de JSON): el admin las acepta, así que la API
    // no responde 413 (DEF-003): sin motivo, se valida (422) y no se aplica nada.
    const large = await post(h, ana, `${I}/conteos/${count.id}/aplicar`, { lines: Array.from({ length: 500 }, (_, slot) => ({ itemId: slot + 1, reason: '', note: 'á'.repeat(400) })) });
    expect(large.res.status).toBe(422);

    const applied = await post(h, ana, `${I}/conteos/${count.id}/aplicar`, { lines: [{ itemId: masa.id, reason: 'merma_no_registrada', note: null }] });
    expect(applied.res.status).toBe(201);
    const result = inventoryCountApplyResponseSchema.parse(applied.json);
    expect(result).toMatchObject({ count: { status: 'aplicado', closedBy: 'Gema Gerente' }, replayed: false });
    const document = kardexDocumentDetailResponseSchema.parse(await (await call(h.url, `${I}/documentos/${result.documentId}`, ana)).json());
    expect([document.document.type, document.countId, document.document.totalCost, document.lines.map((line) => line.quantity)]).toEqual(['conteo', count.id, '40.0000', ['-2.000']]);
    const again = await post(h, ana, `${I}/conteos/${count.id}/aplicar`, { lines: [] });
    expect([again.res.status, inventoryCountApplyResponseSchema.parse(again.json).documentId]).toEqual([200, result.documentId]);
    const closed = await post(h, ana, `${I}/conteos/${count.id}/cancelar`, {});
    expect([closed.res.status, (closed.json as { error: { code: string } }).error.code]).toEqual([409, 'COUNT_CLOSED']);
    const reversal = await post(h, ana, `${I}/documentos/${result.documentId}/reversion`, { reason: 'No' }, { 'Idempotency-Key': 'reversion-de-conteo-000001' });
    expect([reversal.res.status, (reversal.json as { error: { code: string } }).error.code]).toEqual([409, 'COUNT_NOT_REVERSIBLE']);
    expect((await call(h.url, `${I}/conteos/999`, ana)).status).toBe(404);
  });
});

describe('reportes del inventario (REQ-F-053, PR 1)', () => {
  const REPORTS = [`${I}/reportes/opciones`, `${I}/reportes/kardex`, `${I}/reportes/valorizacion`, `${I}/reportes/compras`, `${I}/reportes/precios/1`, `${I}/reportes/mermas`, `${I}/reportes/consumo`, `${I}/reportes/escandallos`, `${I}/reportes/escandallos/1`];

  it('CA-1: Cocina y el editor reciben 403 FORBIDDEN_ROLE sin datos; sin sesión, 401', async () => {
    const h = await startAdmin({ users: [MOLOTES_EDITOR, KITCHEN] });
    for (const user of [MOLOTES_EDITOR, KITCHEN]) {
      const auth = await session(h.url, user);
      for (const path of REPORTS) {
        const res = await call(h.url, path, auth);
        const body = (await res.json()) as Record<string, unknown>;
        expect([res.status, (body.error as { code: string }).code, Object.keys(body)], `${user.role} ${path}`).toEqual([403, 'FORBIDDEN_ROLE', ['error']]);
      }
    }
    for (const path of REPORTS) expect((await call(h.url, path, null)).status, path).toBe(401);
  });

  it('CA-1 y CA-12: el gerente y el administrador consultan con filtros en español; los errores van en el parámetro de la query; no se escribe nada (CA-14)', async () => {
    const h = await startAdmin({ users: [ADMIN, MANAGER] });
    const ana = await session(h.url, MANAGER);
    const { masa } = await catalog(h, ana);
    await post(h, ana, `${I}/documentos/compras`, purchaseBody(masa.id), { 'Idempotency-Key': KEY });
    const documents = h.inventoryStore.state.documents.length;
    const movements = h.inventoryStore.state.movements.length;
    for (const user of [ADMIN, MANAGER]) {
      const auth = await session(h.url, user);
      const get = async (path: string) => {
        const res = await call(h.url, path, auth);
        expect(res.status, path).toBe(200);
        return (await res.json()) as unknown;
      };
      expect(reportOptionsResponseSchema.parse(await get(`${I}/reportes/opciones`)).items.map((item) => item.name)).toEqual(['Masa ficticia']);
      const kardex = kardexReportResponseSchema.parse(await get(`${I}/reportes/kardex?desde=${TODAY}&hasta=${TODAY}&articulo=${masa.id}&tipo=compra`));
      expect([kardex.lines.map((line) => [line.quantity, line.itemName]), kardex.balance?.opening, kardex.balance?.closing]).toEqual([[['50.000', 'Masa ficticia']], '0.000', '50.000']);
      const valuation = valuationReportResponseSchema.parse(await get(`${I}/reportes/valorizacion`));
      expect([valuation.date, valuation.totals.positiveValue]).toEqual([null, '1000.00']);
      const purchases = purchaseReportResponseSchema.parse(await get(`${I}/reportes/compras?desde=${TODAY}&hasta=${TODAY}`));
      expect(purchases.rows.map((row) => [row.amount, row.reversed])).toEqual([['1000.00', false]]);
      const prices = priceHistoryResponseSchema.parse(await get(`${I}/reportes/precios/${masa.id}?desde=${TODAY}&hasta=${TODAY}`));
      expect(prices.entries.map((entry) => [entry.unitCost, entry.variation])).toEqual([['20.0000', null]]);
    }

    const invalid = await call(h.url, `${I}/reportes/kardex?desde=2026-02-30&articulo=abc&pagina=0`, ana);
    expect(invalid.status).toBe(422);
    expect(Object.keys(validationErrorSchema.parse(await invalid.json()).error.fields ?? {}).sort()).toEqual(['articulo', 'desde', 'pagina']);
    const future = await call(h.url, `${I}/reportes/valorizacion?fecha=2099-01-01`, ana);
    expect([future.status, Object.keys(validationErrorSchema.parse(await future.json()).error.fields ?? {})]).toEqual([422, ['fecha']]);
    const unknown = await call(h.url, `${I}/reportes/compras?proveedor=999`, ana);
    expect([unknown.status, Object.keys(validationErrorSchema.parse(await unknown.json()).error.fields ?? {})]).toEqual([422, ['proveedor']]);
    expect((await call(h.url, `${I}/reportes/precios/999`, ana)).status).toBe(404);
    expect((await call(h.url, `${I}/reportes/precios/abc`, ana)).status).toBe(404);
    const waste = wasteReportResponseSchema.parse(await (await call(h.url, `${I}/reportes/mermas?desde=${TODAY}&hasta=${TODAY}&articulo=${masa.id}`, ana)).json());
    expect([waste.rows, waste.total]).toEqual([[], { value: '0.00', noCostLines: 0 }]);
    const consumption = consumptionReportResponseSchema.parse(await (await call(h.url, `${I}/reportes/consumo?desde=${TODAY}&hasta=${TODAY}`, ana)).json());
    expect([consumption.rows, consumption.totals.total]).toEqual([[], { quantity: '0.000', value: '0.00', noCostLines: 0 }]);
    // REQ-F-055 (R-3): los errores de formato y la categoría que no existe, en la misma respuesta.
    const badWaste = await call(h.url, `${I}/reportes/mermas?motivo=robo&usuario=abc&categoria=999`, ana);
    expect([badWaste.status, Object.keys(validationErrorSchema.parse(await badWaste.json()).error.fields ?? {}).sort()]).toEqual([422, ['categoria', 'motivo', 'usuario']]);
    const sheets = costSheetListResponseSchema.parse(await (await call(h.url, `${I}/reportes/escandallos?fecha=${TODAY}`, ana)).json());
    expect([sheets.date, sheets.type, sheets.entries]).toEqual([null, 'compuesto', []]);
    const badSheets = await call(h.url, `${I}/reportes/escandallos?tipo=insumo&fecha=2099-01-01`, ana);
    expect([badSheets.status, Object.keys(validationErrorSchema.parse(await badSheets.json()).error.fields ?? {}).sort()]).toEqual([422, ['fecha', 'tipo']]);
    expect((await call(h.url, `${I}/reportes/escandallos/${masa.id}`, ana)).status).toBe(404);
    expect((await call(h.url, `${I}/reportes/escandallos/999`, ana)).status).toBe(404);
    const badConsumption = await call(h.url, `${I}/reportes/consumo?categoria=999`, ana);
    expect([badConsumption.status, Object.keys(validationErrorSchema.parse(await badConsumption.json()).error.fields ?? {})]).toEqual([422, ['categoria']]);
    expect([h.inventoryStore.state.documents.length, h.inventoryStore.state.movements.length]).toEqual([documents, movements]);
  });

  it('RN-T5-5 (DEF-003): una celda de Mermas o Consumo cuyas líneas son todas sin costo devuelve value null, nunca "0.00"', async () => {
    const h = await startAdmin({ users: [MANAGER] });
    const ana = await session(h.url, MANAGER);
    const { categoryId } = await catalog(h, ana);
    const created = await call(h.url, `${I}/articulos`, ana, { method: 'POST', body: { categoryId, type: 'insumo', name: 'Sal sin costo', baseUnit: 'kg', keyInput: true } });
    const sal = inventoryItemResponseSchema.parse(await created.json()).item;
    expect((await post(h, ana, `${I}/documentos/mermas`, { occurredOn: TODAY, reason: 'otro', note: 'Se mojó', lines: [{ itemId: sal.id, quantity: '1', unit: 'kg' }] })).res.status).toBe(201);
    const waste = wasteReportResponseSchema.parse(await (await call(h.url, `${I}/reportes/mermas?desde=${TODAY}&hasta=${TODAY}`, ana)).json());
    expect([waste.rows.map((row) => [row.quantity, row.value, row.noCostLines]), waste.byReason.map((group) => group.value), waste.total]).toEqual([[['1.000', null, 1]], [null], { value: null, noCostLines: 1 }]);
    const consumption = consumptionReportResponseSchema.parse(await (await call(h.url, `${I}/reportes/consumo?desde=${TODAY}&hasta=${TODAY}`, ana)).json());
    expect([consumption.rows.map((row) => [row.waste, row.production.value]), consumption.totals.waste]).toEqual([[[{ quantity: '1.000', value: null, noCostLines: 1 }, '0.00']], { quantity: '1.000', value: null, noCostLines: 1 }]);
  });
});
