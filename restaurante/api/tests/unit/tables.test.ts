import { describe, expect, it } from 'vitest';

import { createMemoryProductStore } from '@restaurante/core/catalog';
import { createMemoryInventoryStore } from '@restaurante/core/inventory';
import {
  TABLE_MAX_ACTIVE,
  TabValidationError,
  TableHasOpenTabError,
  TableVersionConflictError,
  createMemorySalesStore,
  createTabRepository,
  createTableRepository,
} from '@restaurante/core/sales';

/**
 * Catálogo de mesas del local (REQ-F-058, RF-58-1 y CA-58-1) sobre los stores en memoria: alta, orden, renombre,
 * nombres únicos sin distinguir mayúsculas, tope de mesas activas, desactivación con cuenta abierta e historial.
 * Datos ficticios.
 */

const TZ = 'America/Mexico_City';
const ANA = { id: 7, name: 'Ana Gerente' };

function setup() {
  const salesStore = createMemorySalesStore({ inventory: createMemoryInventoryStore(), products: createMemoryProductStore() });
  const now = () => new Date('2026-12-12T13:00:00-06:00');
  return { tables: createTableRepository({ store: salesStore, now }), tabs: createTabRepository({ store: salesStore, timeZone: TZ, now }) };
}

const errorOf = (promise: Promise<unknown>): Promise<unknown> =>
  promise.then(
    () => null,
    (err: unknown) => err,
  );

describe('catálogo de mesas (REQ-F-058, RF-58-1)', () => {
  it('CA-58-1: alta en orden, renombre y cambio de orden con historial; un nombre repetido sin distinguir mayúsculas se rechaza', async () => {
    const { tables } = setup();
    for (const name of ['Mesa 1', 'Mesa 2', 'Mesa 3', 'Mesa 4', 'Mesa 5', 'Mesa 6', 'Barra']) await tables.create({ name }, ANA);
    expect((await tables.list()).map((table) => [table.name, table.position])).toEqual([
      ['Mesa 1', 1],
      ['Mesa 2', 2],
      ['Mesa 3', 3],
      ['Mesa 4', 4],
      ['Mesa 5', 5],
      ['Mesa 6', 6],
      ['Barra', 7],
    ]);
    const duplicate = await errorOf(tables.create({ name: '  mesa   1 ' }, ANA));
    expect(duplicate).toBeInstanceOf(TabValidationError);
    expect((duplicate as TabValidationError).fields).toEqual({ name: 'Ya hay una mesa con ese nombre.' });

    const barra = (await tables.list()).find((table) => table.name === 'Barra');
    const moved = await tables.update(barra?.id ?? 0, { name: 'Barra larga', position: 1, version: barra?.version }, ANA);
    expect([moved.name, moved.position, moved.version]).toEqual(['Barra larga', 1, 2]);
    // La versión vieja ya no vale: otro usuario la cambió.
    await expect(tables.update(moved.id, { name: 'Barra corta', version: 1 }, ANA)).rejects.toBeInstanceOf(TableVersionConflictError);
    expect((await tables.history(moved.id)).map((change) => [change.action, change.before, change.after])).toEqual([
      ['orden', '7', '1'],
      ['renombre', 'Barra', 'Barra larga'],
      ['alta', null, 'Barra'],
    ]);
  });

  it('CA-58-1: no se desactiva una mesa con cuenta abierta; inactiva no se borra, y no se activa la mesa 51', async () => {
    const { tables, tabs } = setup();
    const first = await tables.create({ name: 'Mesa 1' }, ANA);
    await tabs.open({ tableId: first.id }, ANA, { requestId: 'apertura-mesa-0001' });
    await expect(tables.update(first.id, { active: false, version: first.version }, ANA)).rejects.toBeInstanceOf(TableHasOpenTabError);

    for (let index = 2; index <= TABLE_MAX_ACTIVE; index += 1) await tables.create({ name: `Mesa ${index}` }, ANA);
    const over = await errorOf(tables.create({ name: 'Mesa 51' }, ANA));
    expect((over as TabValidationError).fields.name).toMatch(/Como máximo hay 50 mesas activas/);

    const second = (await tables.list()).find((table) => table.name === 'Mesa 2');
    const off = await tables.update(second?.id ?? 0, { active: false, version: second?.version }, ANA);
    const extra = await tables.create({ name: 'Mesa 51' }, ANA);
    // Con 50 activas otra vez, reactivar la Mesa 2 sería la número 51.
    const again = await errorOf(tables.update(off.id, { active: true, version: off.version }, ANA));
    expect((again as TabValidationError).fields.active).toMatch(/Como máximo hay 50 mesas activas/);
    expect((await tables.list()).length).toBe(TABLE_MAX_ACTIVE + 1);
    expect((await tables.list({ activeOnly: true })).map((table) => table.id)).toContain(extra.id);
    expect((await tables.history(off.id)).map((change) => change.action)).toEqual(['desactivar', 'alta']);
  });
});
