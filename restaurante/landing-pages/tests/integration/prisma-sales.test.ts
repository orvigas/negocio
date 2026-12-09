import { afterEach, describe, expect, it } from 'vitest';

import { businessDate, createInventoryRepository, createKardexRepository, createRecipeRepository, verifyKardex, type InventoryAuthor } from '@restaurante/core/inventory';
import { createSaleLinkRepository, createSaleRepository, pieceKey, unitKeyOf } from '@restaurante/core/sales';
import { createPrismaInventoryStore } from '@restaurante/db/prisma-inventory-store';
import { createPrismaSalesStore } from '@restaurante/db/prisma-sales-store';

import { makeDatabase, type TestDatabase } from '../support/database.ts';

/**
 * Ventas sobre MySQL 8.4 real (REQ-F-056, RF-6): solo lo que depende de la base. Ventas simultáneas sin perder
 * movimientos y con folios consecutivos, el doble envío simultáneo, y la anulación con sus decimales de ida y
 * vuelta. Las reglas del descuento se prueban con los stores en memoria (`api/tests/unit/sales.test.ts`).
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
  const user = await prisma.user.create({ data: { username: 'caja', usernameKey: 'caja', displayName: 'Caja', role: 'cajero', passwordHash: 'x', updatedAt: new Date() } });
  const actor: InventoryAuthor & { id: number } = { id: user.id, name: user.displayName };
  const store = createPrismaInventoryStore({ prisma });
  const salesStore = createPrismaSalesStore({ prisma });
  const inventory = createInventoryRepository({ store });
  const kardex = createKardexRepository({ store, timeZone: TZ });
  const recipes = createRecipeRepository({ store });
  const sales = createSaleRepository({ store: salesStore, timeZone: TZ });
  const links = createSaleLinkRepository({ store: salesStore });
  const today = businessDate(new Date(), TZ);

  const molote = await prisma.product.create({ data: { business: 'molotes', category: 'platillo', slug: 'molote-queso', name: 'Molote de queso', priceCents: 2000, position: 1, updatedAt: new Date() } });
  const taco = await prisma.product.create({ data: { business: 'birria', category: 'platillo', detailsType: 'portion', slug: 'taco', name: 'Taco', priceCents: 3500, position: 1, updatedAt: new Date() } });
  const category = await inventory.createCategory({ name: 'Insumos' }, actor);
  const insumo = (name: string) => inventory.createItem({ type: 'insumo', categoryId: category.id, name, baseUnit: 'g' }, actor);
  const [masa, queso] = [await insumo('Masa'), await insumo('Queso')];
  const compuesto = (name: string) => inventory.createItem({ type: 'compuesto', categoryId: category.id, name, baseUnit: 'pza' }, actor);
  const [moloteItem, tacoItem] = [await compuesto('Molote'), await compuesto('Taco')];
  const line = (ingredientId: number, quantity: string) => ({ ingredientId, quantity, unit: 'g', wastePercent: '0' });
  await recipes.saveVersion(moloteItem.id, { baseVersionId: null, yieldQuantity: '1', lines: [line(masa.id, '90'), line(queso.id, '40')] }, actor);
  // Orden inverso de ingredientes: los candados siguen el orden de id (DT-13).
  await recipes.saveVersion(tacoItem.id, { baseVersionId: null, yieldQuantity: '3', lines: [line(queso.id, '10'), line(masa.id, '100')] }, actor);
  await kardex.createPurchase({ occurredOn: today, lines: [{ itemId: masa.id, quantity: '5000', unit: 'g', amount: '100.00' }, { itemId: queso.id, quantity: '1000', unit: 'g', amount: '200.00' }] }, actor);
  await links.setLink(pieceKey(molote.id), { itemId: moloteItem.id, quantity: '1' }, actor);
  await links.setLink(unitKeyOf(taco.id), { itemId: tacoItem.id, quantity: '1' }, actor);
  const verify = () => verifyKardex({ movementsAfter: (id, seq, limit) => store.read((r) => r.movementsAfter(id, seq, limit)), allStock: () => store.read((r) => r.allStock()) });
  const quantityOf = async (itemId: number) => (await prisma.inventoryStock.findUniqueOrThrow({ where: { itemId } })).quantity.toFixed(3);
  return { prisma, sales, actor, molote, taco, masa, queso, verify, quantityOf };
}

describe('ventas en MySQL (REQ-F-056, RF-6)', () => {
  it('ventas simultáneas de los dos negocios: ningún movimiento perdido, folios consecutivos y la existencia exacta', async () => {
    const { prisma, sales, actor, molote, taco, masa, queso, verify, quantityOf } = await setup();
    const results = await Promise.allSettled(
      Array.from({ length: 12 }, (_, index) =>
        index % 2 === 0
          ? sales.create({ business: 'molotes', lines: [{ unitKey: pieceKey(molote.id), quantity: 2 }], payments: [{ method: 'efectivo', amountCents: 4000 }], expectedTotalCents: 4000 }, actor, {
              requestId: `venta-simultanea-${String(index).padStart(4, '0')}`,
              canManage: false,
            })
          : sales.create({ business: 'birria', lines: [{ unitKey: unitKeyOf(taco.id), quantity: 1 }], payments: [{ method: 'tarjeta', amountCents: 3500 }], expectedTotalCents: 3500 }, actor, {
              requestId: `venta-simultanea-${String(index).padStart(4, '0')}`,
              canManage: false,
            }),
      ),
    );
    expect(results.filter((result) => result.status === 'rejected')).toEqual([]);
    const folios = (await prisma.sale.findMany({ orderBy: { folio: 'asc' }, select: { folio: true } })).map((row) => row.folio);
    expect(folios).toEqual(Array.from({ length: 12 }, (_, index) => index + 1));
    // Masa: 6 × 180 g + 6 × 33.333 g (100 g ÷ 3, un redondeo por venta); queso: 6 × 80 g + 6 × 3.333 g.
    expect([await quantityOf(masa.id), await quantityOf(queso.id)]).toEqual(['3720.002', '500.002']);
    const seqs = (await prisma.inventoryMovement.findMany({ where: { itemId: masa.id }, orderBy: { seq: 'asc' }, select: { seq: true } })).map((row) => row.seq);
    expect(seqs).toEqual(Array.from({ length: 13 }, (_, index) => index + 1));
    expect((await verify()).issues).toEqual([]);
  });

  it('doble envío simultáneo: una sola venta y un solo documento; la anulación devuelve las existencias con sus decimales', async () => {
    const { prisma, sales, actor, molote, masa, quantityOf } = await setup();
    const input = { business: 'molotes', lines: [{ unitKey: pieceKey(molote.id), quantity: 3 }], payments: [{ method: 'efectivo', amountCents: 6000 }], expectedTotalCents: 6000 };
    const [a, b] = await Promise.all([
      sales.create(input, actor, { requestId: 'doble-envio-000001', canManage: false }),
      sales.create(input, actor, { requestId: 'doble-envio-000001', canManage: false }),
    ]);
    expect(a.sale.id).toBe(b.sale.id);
    expect([a.replayed, b.replayed].sort()).toEqual([false, true]);
    expect(await prisma.sale.count()).toBe(1);
    expect(await prisma.inventoryDocument.count({ where: { type: 'venta' } })).toBe(1);
    const saved = await sales.get(a.sale.id);
    expect(saved).toEqual(a.sale);
    expect(await quantityOf(masa.id)).toBe('4730.000');
    const cancelled = await sales.cancel(a.sale.id, { reason: 'Error de captura' }, actor);
    expect([cancelled.status, cancelled.cancelDocumentId === null]).toEqual(['anulada', false]);
    expect(await quantityOf(masa.id)).toBe('5000.000');
  });

  it('ventas simultáneas sin descuento (sin documento del Kardex): folios consecutivos sin huecos', async () => {
    const { prisma, sales, actor } = await setup();
    const agua = await prisma.product.create({ data: { business: 'molotes', category: 'bebida', slug: 'agua', name: 'Agua', priceCents: 2500, position: 2, updatedAt: new Date() } });
    const results = await Promise.allSettled(
      Array.from({ length: 8 }, (_, index) =>
        sales.create({ business: 'molotes', lines: [{ unitKey: unitKeyOf(agua.id), quantity: 1 }], payments: [{ method: 'efectivo', amountCents: 2500 }], expectedTotalCents: 2500 }, actor, {
          requestId: `venta-sin-documento-${String(index).padStart(4, '0')}`,
          canManage: false,
        }),
      ),
    );
    expect(results.filter((result) => result.status === 'rejected')).toEqual([]);
    const rows = await prisma.sale.findMany({ orderBy: { folio: 'asc' }, select: { folio: true, documentId: true, noDiscount: true } });
    expect(rows.map((row) => row.folio)).toEqual(Array.from({ length: 8 }, (_, index) => index + 1));
    expect(rows.every((row) => row.documentId === null && row.noDiscount)).toBe(true);
    expect(await prisma.inventoryDocument.count({ where: { type: 'venta' } })).toBe(0);
  });
});
