import { describe, expect, it } from 'vitest';

import {
  CountAlreadyOpenError,
  CountClosedError,
  CountNotReversibleError,
  InventoryValidationError,
  createCountRepository,
  createInventoryRepository,
  createKardexRepository,
  createMemoryInventoryStore,
  formatDecimal,
  verifyKardex,
} from '@restaurante/core/inventory';

/**
 * Conteos físicos (REQ-F-052, RF-T4-4, RN-T4-4 y RN-T4-5) sobre el store en memoria: las reglas que no dependen de
 * MySQL. La clave única del conteo abierto y la concurrencia se prueban en
 * `landing-pages/tests/integration/prisma-inventory-kardex.test.ts`.
 */

const ANA = { id: 7, name: 'Ana Gerente' };
const NOW = new Date('2026-11-25T18:00:00.000Z');
const TODAY = '2026-11-25';
const q3 = (value: bigint | null | undefined) => (value === null || value === undefined ? null : formatDecimal(value, 3));
const c4 = (value: bigint | null | undefined) => (value === null || value === undefined ? null : formatDecimal(value, 4));

async function setup() {
  const store = createMemoryInventoryStore();
  const inventory = createInventoryRepository({ store, now: () => NOW });
  const kardex = createKardexRepository({ store, timeZone: 'America/Mexico_City', now: () => NOW });
  const counts = createCountRepository({ store, kardex, now: () => NOW });
  const abarrotes = await inventory.createCategory({ name: 'Abarrotes' }, ANA);
  const carnes = await inventory.createCategory({ name: 'Carnes' }, ANA);
  const masa = await inventory.createItem({ type: 'insumo', categoryId: abarrotes.id, name: 'Masa de maíz', baseUnit: 'kg', units: [{ name: 'bulto', factor: '25' }] }, ANA);
  const queso = await inventory.createItem({ type: 'insumo', categoryId: abarrotes.id, name: 'Queso', baseUnit: 'kg' }, ANA);
  const res = await inventory.createItem({ type: 'insumo', categoryId: carnes.id, name: 'Res', baseUnit: 'kg' }, ANA);
  const purchase = (itemId: number, quantity: string, amount: string) => kardex.createPurchase({ occurredOn: TODAY, lines: [{ itemId, quantity, unit: 'kg', amount }] }, ANA);
  const stockOf = (itemId: number) => store.state.stock.get(itemId);
  const movesOf = (documentId: number) => store.state.movements.filter((m) => m.documentId === documentId).map((m) => [m.itemId, q3(m.quantity), c4(m.unitCost), c4(m.lineTotal)]);
  return { store, inventory, kardex, counts, abarrotes, carnes, masa, queso, res, purchase, stockOf, movesOf };
}

async function fieldsOf(promise: Promise<unknown>): Promise<Record<string, string>> {
  const error: unknown = await promise.then(
    () => null,
    (err: unknown) => err,
  );
  expect(error).toBeInstanceOf(InventoryValidationError);
  return (error as InventoryValidationError).fields;
}

describe('conteos físicos (REQ-F-052, RF-T4-4, RN-T4-4 y RN-T4-5)', () => {
  it('CA-13 y CA-14: un solo conteo abierto (el segundo trae el id del abierto); la captura muestra y guarda la existencia teórica; solo artículos activos de la categoría', async () => {
    const { counts, inventory, abarrotes, masa, queso, res, purchase } = await setup();
    await purchase(masa.id, '12', '240.00');
    const count = await counts.open({ categoryId: abarrotes.id }, ANA);
    expect(count).toMatchObject({ status: 'abierto', categoryId: abarrotes.id, openedByName: 'Ana Gerente', documentId: null });
    const second: unknown = await counts.open({ categoryId: null }, ANA).catch((err: unknown) => err);
    expect(second).toBeInstanceOf(CountAlreadyOpenError);
    expect((second as CountAlreadyOpenError).countId).toBe(count.id);

    const sheet = await counts.sheet(count.id);
    expect(sheet.entries.map((entry) => [entry.item.name, q3(entry.quantity)])).toEqual([
      ['Masa de maíz', '12.000'],
      ['Queso', '0.000'],
    ]);
    // En bultos: 0.4 bulto = 10.000 kg. El teórico es el de este momento.
    await counts.capture(count.id, { lines: [{ itemId: masa.id, quantity: '0.4', unit: 'bulto' }] }, ANA);
    const [line] = (await counts.get(count.id)).entries;
    expect([q3(line?.line.countedQuantity), q3(line?.line.enteredQuantity), line?.line.enteredUnit, q3(line?.line.theoreticalQuantity), q3(line?.difference)]).toEqual(['10.000', '0.400', 'bulto', '12.000', '-2.000']);

    // DT-T4-3: un artículo de otra categoría o inactivo no se captura.
    expect(await fieldsOf(counts.capture(count.id, { lines: [{ itemId: res.id, quantity: '1', unit: 'kg' }] }, ANA))).toHaveProperty('lines.0.item');
    await inventory.deactivateItem(queso.id, { version: (await inventory.getItem(queso.id)).item.version }, ANA);
    // REQ-F-055 (R-4): el mensaje dice cómo seguir.
    expect(await fieldsOf(counts.capture(count.id, { lines: [{ itemId: queso.id, quantity: '1', unit: 'kg' }] }, ANA))).toHaveProperty('lines.0.item', 'El artículo se inactivó: reactívalo para contarlo o cancela el conteo.');
    expect((await counts.sheet(count.id)).entries.map((entry) => entry.item.name)).toEqual(['Masa de maíz']);

    // DT-T4-3 y REQ-F-055 (R-4): un artículo capturado que se inactivó antes de aplicar se rechaza en su línea, con la salida.
    await inventory.deactivateItem(masa.id, { version: (await inventory.getItem(masa.id)).item.version }, ANA);
    expect(await fieldsOf(counts.apply(count.id, { lines: [{ itemId: masa.id, reason: 'error_captura' }] }, ANA))).toEqual({ 'lines.0.item': 'El artículo se inactivó: reactívalo para contarlo o cancela el conteo.' });
  });

  it('CA-15: toda diferencia exige un motivo de la lista, señalado en su línea; «otro» exige nota; nada se escribe hasta que todo es válido', async () => {
    const { store, counts, masa, queso, purchase } = await setup();
    await purchase(masa.id, '12', '240.00');
    await purchase(queso.id, '5', '500.00');
    const count = await counts.open({}, ANA);
    await counts.capture(count.id, { lines: [{ itemId: masa.id, quantity: '10', unit: 'kg' }, { itemId: queso.id, quantity: '6', unit: 'kg' }] }, ANA);
    const documents = store.state.documents.length;

    expect(await fieldsOf(counts.apply(count.id, { lines: [{ itemId: masa.id, reason: 'error_captura' }] }, ANA))).toEqual({ 'lines.1.reason': 'Elige el motivo de la diferencia.' });
    expect(await fieldsOf(counts.apply(count.id, { lines: [{ itemId: masa.id, reason: 'caducidad' }, { itemId: queso.id, reason: 'error_captura' }] }, ANA))).toHaveProperty('lines.0.reason');
    expect(await fieldsOf(counts.apply(count.id, { lines: [{ itemId: masa.id, reason: 'otro' }, { itemId: queso.id, reason: 'error_captura' }] }, ANA))).toEqual({ 'lines.0.note': 'Con el motivo «otro», explícalo en la nota.' });
    // REQ-F-055 (R-5): `lines` que no es una lista da el error de tipo; más de 500 líneas, el del tope.
    expect(await fieldsOf(counts.apply(count.id, { lines: 'x' }, ANA))).toEqual({ lines: 'Las líneas deben enviarse como una lista.' });
    expect(await fieldsOf(counts.apply(count.id, { lines: Array.from({ length: 501 }, () => ({ itemId: masa.id })) }, ANA))).toEqual({ lines: 'Envía como máximo 500 líneas.' });
    expect([store.state.documents.length, (await counts.get(count.id)).count.status]).toEqual([documents, 'abierto']);

    const done = await counts.apply(count.id, { lines: [{ itemId: masa.id, reason: 'otro', note: 'Se cayó un costal' }, { itemId: queso.id, reason: 'error_captura' }] }, ANA);
    const detail = await counts.get(count.id);
    expect(detail.entries.map((entry) => [entry.item.name, entry.line.reason, entry.line.note])).toEqual([
      ['Masa de maíz', 'otro', 'Se cayó un costal'],
      ['Queso', 'error_captura', null],
    ]);
    expect(done.document?.type).toBe('conteo');
  });

  it('CA-16 y RN-T4-5: la diferencia se suma a la existencia de ahora; un faltante sale al CPP, un sobrante entra al CPP sin cambiarlo y sin CPP queda «sin costo»; el total es la suma de los valores', async () => {
    const { store, kardex, inventory, abarrotes, counts, masa, queso, purchase, stockOf, movesOf } = await setup();
    const sal = await inventory.createItem({ type: 'insumo', categoryId: abarrotes.id, name: 'Sal', baseUnit: 'kg' }, ANA);
    await purchase(masa.id, '12', '240.00'); // CPP 20.0000
    await purchase(queso.id, '5', '500.00'); // CPP 100.0000
    const lastCost = c4(stockOf(queso.id)?.lastCost);
    const count = await counts.open({}, ANA);
    await counts.capture(count.id, { lines: [{ itemId: masa.id, quantity: '10', unit: 'kg' }, { itemId: queso.id, quantity: '6', unit: 'kg' }, { itemId: sal.id, quantity: '2', unit: 'kg' }] }, ANA);
    // Después de la captura: una merma de 3.000 (12 -> 9).
    await kardex.createWaste({ occurredOn: TODAY, reason: 'caducidad', lines: [{ itemId: masa.id, quantity: '3', unit: 'kg' }] }, ANA);

    const done = await counts.apply(
      count.id,
      { lines: [{ itemId: masa.id, reason: 'merma_no_registrada' }, { itemId: queso.id, reason: 'error_captura' }, { itemId: sal.id, reason: 'consumo_no_registrado' }] },
      ANA,
    );
    const documentId = done.document?.id ?? 0;
    expect(movesOf(documentId)).toEqual([
      [masa.id, '-2.000', '20.0000', '40.0000'],
      [queso.id, '1.000', '100.0000', '100.0000'],
      [sal.id, '2.000', null, null],
    ]);
    expect(c4(done.document?.totalCost)).toBe('140.0000');
    expect([q3(stockOf(masa.id)?.quantity), q3(stockOf(queso.id)?.quantity), c4(stockOf(queso.id)?.avgCost), c4(stockOf(queso.id)?.lastCost), q3(stockOf(sal.id)?.quantity), stockOf(sal.id)?.avgCost]).toEqual(['7.000', '6.000', '100.0000', lastCost, '2.000', null]);
    expect(done.count).toMatchObject({ status: 'aplicado', documentId, closedByName: 'Ana Gerente' });
    expect((await kardex.getDocument(documentId)).countId).toBe(count.id);
    const reader = { movementsAfter: (id: number, seq: number, limit: number) => store.read((r) => r.movementsAfter(id, seq, limit)), allStock: () => store.read((r) => r.allStock()) };
    expect((await verifyKardex(reader)).issues).toEqual([]);
  });

  it('CA-17: sin movimiento las líneas con diferencia 0 y lo no capturado; aplicado no se modifica ni se revierte; cancelado no mueve nada; después se abre otro', async () => {
    const { store, kardex, counts, masa, queso, purchase, movesOf } = await setup();
    await purchase(masa.id, '12', '240.00');
    await purchase(queso.id, '5', '500.00');
    const first = await counts.open({}, ANA);
    // Sin capturar nada no se aplica.
    expect(await fieldsOf(counts.apply(first.id, {}, ANA))).toHaveProperty('lines');
    await counts.capture(first.id, { lines: [{ itemId: masa.id, quantity: '12', unit: 'kg' }, { itemId: queso.id, quantity: '4', unit: 'kg' }] }, ANA);
    // Vaciar una cantidad quita la captura.
    await counts.capture(first.id, { lines: [{ itemId: masa.id, quantity: '', unit: 'kg' }, { itemId: queso.id, quantity: '4', unit: 'kg' }] }, ANA);
    await counts.capture(first.id, { lines: [{ itemId: masa.id, quantity: '12', unit: 'kg' }] }, ANA);
    const done = await counts.apply(first.id, { lines: [{ itemId: queso.id, reason: 'merma_no_registrada' }] }, ANA);
    expect(movesOf(done.document?.id ?? 0)).toEqual([[queso.id, '-1.000', '100.0000', '100.0000']]);

    const again = await counts.apply(first.id, { lines: [] }, ANA);
    expect([again.replayed, again.document?.id]).toEqual([true, done.document?.id]);
    await expect(counts.capture(first.id, { lines: [{ itemId: masa.id, quantity: '1', unit: 'kg' }] }, ANA)).rejects.toBeInstanceOf(CountClosedError);
    await expect(counts.cancel(first.id, ANA)).rejects.toBeInstanceOf(CountClosedError);
    await expect(kardex.reverseDocument(done.document?.id ?? 0, { reason: 'Me equivoqué' }, ANA)).rejects.toBeInstanceOf(CountNotReversibleError);

    const second = await counts.open({}, ANA);
    await counts.capture(second.id, { lines: [{ itemId: masa.id, quantity: '1', unit: 'kg' }] }, ANA);
    const movements = store.state.movements.length;
    expect((await counts.cancel(second.id, ANA)).status).toBe('cancelado');
    await expect(counts.apply(second.id, { lines: [{ itemId: masa.id, reason: 'error_captura' }] }, ANA)).rejects.toBeInstanceOf(CountClosedError);
    expect(store.state.movements.length).toBe(movements);

    // Todo coincide: se cierra aplicado sin documento.
    const third = await counts.open({}, ANA);
    await counts.capture(third.id, { lines: [{ itemId: masa.id, quantity: '12', unit: 'kg' }] }, ANA);
    const equal = await counts.apply(third.id, {}, ANA);
    expect([equal.count.status, equal.document, store.state.movements.length]).toEqual(['aplicado', null, movements]);
  });
});
