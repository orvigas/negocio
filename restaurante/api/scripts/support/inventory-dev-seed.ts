import type { InventoryAuthor, InventoryItem, InventoryRepository, KardexRepository, RecipeRepository, SupplierRepository } from '@restaurante/core/inventory';
import type { SaleActor, SaleLinkRepository, SaleRepository, TableRepository } from '@restaurante/core/sales';

/**
 * Semilla de desarrollo y pruebas del inventario (REQ-F-049, RF-10, CA-12 y PV-5). Datos ficticios:
 * nunca se cargan en producción ni al arrancar la `api` (solo con `npm run inventory:seed-dev`). Pasa
 * por los repositorios de core, así que cumple las mismas reglas y deja su historial con el autor
 * "Semilla de desarrollo".
 *
 * Desde REQ-F-050 (RF-12): costos de referencia ficticios en la mayoría de los insumos y uno sin costo
 * (Cebolla), una mano de obra no inventariable en `hr` y tres recetas: "Salsa base" y "Carne cocida
 * ficticia" (Intermedios; la carne con la merma de cocción en su línea, RN-T2-1) y "Taco ficticio"
 * (Compuesto de 2 niveles que usa las dos, la mano de obra y la cebolla: queda «Sin costo»).
 *
 * Desde REQ-F-051 (RF-15): proveedores, saldos iniciales y compras ficticios, con CPP, un artículo
 * «Sin costo» (la cebolla, sin movimientos ni referencia), un negativo y un documento revertido
 * (`seedKardexDev`).
 *
 * Desde REQ-F-056 (Ventas T1): enlaces ficticios de las unidades de venta del menú con sus artículos
 * (`seedSaleLinksDev`) y, si la base ya tiene un usuario que pueda ser su autor, unas ventas ficticias
 * con pago mixto, una sin descuento y una anulada (`seedSalesDev`).
 */

export const DEV_SEED_AUTHOR: InventoryAuthor = Object.freeze({ id: null, name: 'Semilla de desarrollo' });

/** Hosts aceptados: los mismos que la salvaguarda de las bases de pruebas (landing-pages/tests/support/test-database-config.ts). */
export const DEV_SEED_HOSTS: readonly string[] = Object.freeze(['127.0.0.1', 'localhost', '::1', 'mysql-dev']);

/** Motivo por el que la semilla no puede correr con esa configuración; null si es local y de desarrollo. */
export function devSeedRefusal({ nodeEnv, host }: { nodeEnv: string | undefined; host: string }): string | null {
  if (nodeEnv === 'production') return 'La semilla de desarrollo no se ejecuta con NODE_ENV=production.';
  if (!DEV_SEED_HOSTS.includes(host)) return `La semilla de desarrollo solo se ejecuta contra una base local (${DEV_SEED_HOSTS.join(', ')}).`;
  return null;
}

const CATEGORIES = ['Abarrotes', 'Carnes', 'Verduras', 'Lácteos', 'Producción', 'Platillos', 'Bebidas'] as const;
type Category = (typeof CATEGORIES)[number];

interface SeedItem {
  name: string;
  type: 'insumo' | 'intermedio' | 'compuesto' | 'reventa';
  category: Category;
  baseUnit?: string;
  units?: { name: string; factor: string }[];
  /** Costo de referencia ficticio por unidad base (REQ-F-050). */
  referenceCost?: string;
  inventoriable?: boolean;
  variants?: { name: string; baseUnit: string; units?: { name: string; factor: string }[]; referenceCost?: string }[];
}

const ITEMS: readonly SeedItem[] = [
  { name: 'Masa de maíz', type: 'insumo', category: 'Abarrotes', baseUnit: 'kg', units: [{ name: 'bulto', factor: '25' }], referenceCost: '18' },
  { name: 'Carne de res cruda', type: 'insumo', category: 'Carnes', baseUnit: 'kg', referenceCost: '160' },
  { name: 'Sal', type: 'insumo', category: 'Abarrotes', baseUnit: 'kg', referenceCost: '12' },
  { name: 'Jitomate', type: 'insumo', category: 'Verduras', baseUnit: 'kg', referenceCost: '28' },
  // Sin costo de referencia a propósito: deja «Sin costo» la receta que la usa (HU-4).
  { name: 'Cebolla', type: 'insumo', category: 'Verduras', baseUnit: 'kg' },
  { name: 'Queso', type: 'insumo', category: 'Lácteos', baseUnit: 'kg', referenceCost: '140' },
  { name: 'Mano de obra ficticia', type: 'insumo', category: 'Producción', baseUnit: 'hr', inventoriable: false, referenceCost: '80' },
  { name: 'Tortilla', type: 'intermedio', category: 'Producción', baseUnit: 'pza' },
  { name: 'Consomé', type: 'intermedio', category: 'Producción', baseUnit: 'L' },
  { name: 'Salsa', type: 'intermedio', category: 'Producción', baseUnit: 'L' },
  { name: 'Quesabirria', type: 'compuesto', category: 'Platillos', baseUnit: 'pza' },
  { name: 'Taco de birria', type: 'compuesto', category: 'Platillos', baseUnit: 'pza' },
  { name: 'Molote', type: 'compuesto', category: 'Platillos', baseUnit: 'pza' },
  { name: 'Salsa base', type: 'intermedio', category: 'Producción', baseUnit: 'L' },
  { name: 'Carne cocida ficticia', type: 'intermedio', category: 'Producción', baseUnit: 'kg' },
  { name: 'Taco ficticio', type: 'compuesto', category: 'Platillos', baseUnit: 'pza' },
  {
    name: 'Refresco 600 ml',
    type: 'reventa',
    category: 'Bebidas',
    variants: [
      { name: 'Refresco Coca-Cola 600 ml', baseUnit: 'pza', units: [{ name: 'caja', factor: '24' }], referenceCost: '15' },
      { name: 'Refresco Mundet 600 ml', baseUnit: 'pza', units: [{ name: 'caja', factor: '24' }], referenceCost: '13' },
    ],
  },
  {
    name: 'Agua fresca',
    type: 'reventa',
    category: 'Bebidas',
    variants: [
      { name: 'Agua fresca de horchata', baseUnit: 'L' },
      { name: 'Agua fresca de jamaica', baseUnit: 'L' },
    ],
  },
];

/** Recetas ficticias (RF-12): [ingrediente, neta, unidad, merma %]. */
const RECIPES: readonly { item: string; yieldQuantity: string; note: string; lines: readonly (readonly [string, string, string, string])[] }[] = [
  { item: 'Salsa base', yieldQuantity: '1.000', note: 'Receta ficticia de desarrollo.', lines: [['Jitomate', '1.500', 'kg', '0'], ['Sal', '20', 'g', '0']] },
  // RN-T2-1: la neta es la carne ya cocida; la pérdida por cocción va como merma de su línea.
  { item: 'Carne cocida ficticia', yieldQuantity: '6.000', note: 'Receta ficticia: 6 kg cocidos de 10 kg crudos.', lines: [['Carne de res cruda', '6.000', 'kg', '40']] },
  {
    item: 'Taco ficticio',
    yieldQuantity: '1',
    note: 'Receta ficticia de 2 niveles.',
    lines: [
      ['Carne cocida ficticia', '80', 'g', '0'],
      ['Salsa base', '20', 'ml', '0'],
      ['Cebolla', '10', 'g', '0'],
      ['Mano de obra ficticia', '0.010', 'hr', '0'],
    ],
  },
];

/**
 * Carga la semilla si el inventario está vacío (idempotente: con cualquier artículo o categoría ya
 * guardados no hace nada). Devuelve cuántos artículos y recetas creó (0 si no hizo nada).
 */
export async function seedInventoryDev(
  { inventory, recipes }: { inventory: InventoryRepository; recipes: RecipeRepository },
  author: InventoryAuthor = DEV_SEED_AUTHOR,
): Promise<{ created: number; recipes: number }> {
  const [existing, categories] = await Promise.all([inventory.listItems({ status: 'all' }), inventory.listCategories()]);
  if (existing.page.total > 0 || categories.length > 0) return { created: 0, recipes: 0 };

  const categoryIds = new Map<Category, number>();
  for (const name of CATEGORIES) categoryIds.set(name, (await inventory.createCategory({ name }, author)).id);

  let created = 0;
  const byName = new Map<string, InventoryItem>();
  for (const { name, type, category, baseUnit, units, referenceCost, inventoriable, variants } of ITEMS) {
    const categoryId = categoryIds.get(category);
    if (variants) {
      const parent = await inventory.createItem({ kind: 'parent', type, categoryId, name }, author);
      created += 1;
      for (const variant of variants) {
        await inventory.createItem({ kind: 'variant', parentId: parent.id, ...variant }, author);
        created += 1;
      }
    } else {
      const item = await inventory.createItem({ type, categoryId, name, baseUnit, ...(units ? { units } : {}), ...(referenceCost ? { referenceCost } : {}), ...(inventoriable === false ? { inventoriable } : {}) }, author);
      byName.set(name, item);
      created += 1;
    }
  }

  for (const recipe of RECIPES) {
    const item = byName.get(recipe.item);
    if (!item) throw new Error(`Semilla incoherente: falta el artículo de una receta (${recipe.item})`);
    const lines = recipe.lines.map(([ingredient, quantity, unit, wastePercent]) => {
      const found = byName.get(ingredient);
      if (!found) throw new Error(`Semilla incoherente: falta un ingrediente (${ingredient})`);
      return { ingredientId: found.id, quantity, unit, wastePercent };
    });
    await recipes.saveVersion(item.id, { baseVersionId: null, yieldQuantity: recipe.yieldQuantity, note: recipe.note, lines }, author);
  }
  return { created, recipes: RECIPES.length };
}

/** Proveedores ficticios (RF-15): el último queda inactivo. Solo dominios `.example` y teléfonos de ceros. */
const SUPPLIERS: readonly { name: string; contact: string | null; active: boolean }[] = [
  { name: 'Molino ficticio', contact: 'ventas@molino.example', active: true },
  { name: 'Carnes ficticias', contact: '3300000000', active: true },
  { name: 'Abarrotes de prueba', contact: null, active: false },
];

/**
 * Kardex ficticio de desarrollo (REQ-F-051, RF-15 y CA-28), sobre los artículos de `seedInventoryDev`.
 * Idempotente: con cualquier proveedor o documento ya guardado no hace nada. Pasa por los repositorios de
 * core, así que la cadena cuadra (`inventory:verify` da 0). Devuelve cuántos proveedores y documentos creó.
 */
export async function seedKardexDev(
  { inventory, suppliers, kardex }: { inventory: InventoryRepository; suppliers: SupplierRepository; kardex: KardexRepository },
  today: string,
  author: InventoryAuthor = DEV_SEED_AUTHOR,
): Promise<{ suppliers: number; documents: number }> {
  const [existingSuppliers, existingDocuments] = await Promise.all([suppliers.listSuppliers({ status: 'all' }), kardex.listDocuments()]);
  if (existingSuppliers.page.total > 0 || existingDocuments.page.total > 0) return { suppliers: 0, documents: 0 };

  const supplierIds = new Map<string, number>();
  for (const { name, contact, active } of SUPPLIERS) {
    const supplier = await suppliers.createSupplier({ name, contact }, author);
    if (!active) await suppliers.deactivateSupplier(supplier.id, { version: supplier.version }, author);
    supplierIds.set(name, supplier.id);
  }

  const items = new Map<string, number>();
  for (let page = 1; ; page += 1) {
    const result = await inventory.listItems({ status: 'all', page });
    for (const item of result.items) items.set(item.name, item.id);
    if (page * result.page.size >= result.page.total) break;
  }
  const itemId = (name: string): number => {
    const found = items.get(name);
    if (found === undefined) throw new Error(`Semilla incoherente: falta un artículo del Kardex (${name})`);
    return found;
  };
  let documents = 0;
  const count = async (task: Promise<unknown>) => {
    await task;
    documents += 1;
  };
  await count(
    kardex.createInitialBalance(
      {
        occurredOn: today,
        note: 'Saldo inicial ficticio de desarrollo.',
        lines: [
          { itemId: itemId('Jitomate'), quantity: '5', unit: 'kg', unitCost: '25' },
          { itemId: itemId('Sal'), quantity: '2', unit: 'kg', unitCost: '12' },
          { itemId: itemId('Queso'), quantity: '3', unit: 'kg', unitCost: '140' },
        ],
      },
      author,
    ),
  );
  // CA-1 y CA-2: 2 bultos por 1 000.00 (20.0000/kg) y 25 kg por 600.00 (CPP 21.3333).
  await count(kardex.createPurchase({ occurredOn: today, supplierId: supplierIds.get('Molino ficticio'), reference: 'F-0001', lines: [{ itemId: itemId('Masa de maíz'), quantity: '2', unit: 'bulto', amount: '1000.00' }] }, author));
  await count(kardex.createPurchase({ occurredOn: today, supplierId: supplierIds.get('Molino ficticio'), reference: 'F-0002', lines: [{ itemId: itemId('Masa de maíz'), quantity: '25', unit: 'kg', amount: '600.00' }] }, author));
  await count(kardex.createPurchase({ occurredOn: today, supplierId: supplierIds.get('Carnes ficticias'), lines: [{ itemId: itemId('Carne de res cruda'), quantity: '10', unit: 'kg', amount: '1600.00' }] }, author));
  // Un negativo (RN-T3-7): sale más queso del que había.
  await count(kardex.createAdjustment({ occurredOn: today, reason: 'otro', note: 'Salida ficticia para ver un negativo.', lines: [{ itemId: itemId('Queso'), direction: 'salida', quantity: '4', unit: 'kg' }] }, author));
  // Un documento revertido (RN-T3-6).
  const wrong = await kardex.createPurchase({ occurredOn: today, lines: [{ itemId: itemId('Sal'), quantity: '1', unit: 'kg', amount: '15.00' }] }, author);
  documents += 1;
  await count(kardex.reverseDocument(wrong.document.id, { reason: 'Compra ficticia capturada por error.' }, author));
  return { suppliers: SUPPLIERS.length, documents };
}

/** Enlaces ficticios (REQ-F-056, RF-1): prefijo del producto (o etiqueta de la variante) → artículo y cantidad. */
const SALE_LINKS: readonly { match: (unit: { productName: string; label: string | null; kind: string }) => boolean; item: string; quantity: (label: string | null) => string }[] = [
  { match: (unit) => unit.kind === 'pieza' && unit.productName.toLowerCase().startsWith('molote'), item: 'Molote', quantity: () => '1' },
  { match: (unit) => unit.kind === 'orden' && unit.productName.toLowerCase().startsWith('molote'), item: 'Molote', quantity: (label) => /(\d+)/.exec(label ?? '')?.[1] ?? '1' },
  { match: (unit) => unit.productName.toLowerCase().startsWith('quesabirria'), item: 'Quesabirria', quantity: () => '1' },
  { match: (unit) => unit.productName.toLowerCase().startsWith('taco de birria'), item: 'Taco ficticio', quantity: () => '1' },
  { match: (unit) => (unit.label ?? '').toLowerCase().startsWith('coca-cola'), item: 'Refresco 600 ml', quantity: () => '1' },
];

/**
 * Enlaces ficticios de desarrollo (REQ-F-056, RF-1) sobre el menú cargado y los artículos de `seedInventoryDev`.
 * Idempotente: si ya hay algún enlace, no hace nada. Devuelve cuántos creó.
 */
export async function seedSaleLinksDev(
  { inventory, links }: { inventory: InventoryRepository; links: SaleLinkRepository },
  author: InventoryAuthor = DEV_SEED_AUTHOR,
): Promise<{ links: number }> {
  const businesses = await Promise.all([links.listUnits({ business: 'molotes' }), links.listUnits({ business: 'birria' })]);
  const units = businesses.flatMap((entry) => entry.units);
  if (units.some((entry) => entry.link !== null)) return { links: 0 };
  const items = new Map<string, number>();
  for (let page = 1; ; page += 1) {
    const result = await inventory.listItems({ status: 'active', page });
    for (const item of result.items) items.set(item.name, item.id);
    if (page * result.page.size >= result.page.total) break;
  }
  let created = 0;
  for (const { unit } of units) {
    const rule = SALE_LINKS.find((entry) => entry.match(unit));
    const itemId = rule ? items.get(rule.item) : undefined;
    if (!rule || itemId === undefined) continue;
    await links.setLink(unit.key, { itemId, quantity: rule.quantity(unit.label) }, author);
    created += 1;
  }
  return { links: created };
}

/**
 * Ventas ficticias de desarrollo (REQ-F-056): por negocio, dos unidades enlazadas y una sin enlace (para ver
 * pendientes); la primera con pago mixto y la última anulada. Cada venta necesita un autor real (`actor`).
 * Idempotente: si ya hay ventas, no hace nada. Devuelve cuántas creó.
 */
export async function seedSalesDev({ sales, links }: { sales: SaleRepository; links: SaleLinkRepository }, actor: SaleActor): Promise<{ sales: number }> {
  if ((await sales.list()).page.total > 0) return { sales: 0 };
  let created = 0;
  let last: number | null = null;
  for (const business of ['molotes', 'birria'] as const) {
    const [{ units }, linkable] = await Promise.all([sales.options({ business }, actor), links.listUnits({ business })]);
    const linked = new Set(linkable.units.filter((entry) => entry.link !== null).map((entry) => entry.unit.key));
    const simple = units.filter((entry) => !entry.variants?.length);
    const chosen = [...simple.filter((entry) => linked.has(entry.key)).slice(0, 2), ...simple.filter((entry) => !linked.has(entry.key)).slice(0, 1)];
    for (const unit of chosen) {
      const quantity = 2;
      const total = unit.priceCents * quantity;
      const half = Math.floor(total / 2);
      const payments = created === 0 ? [{ method: 'efectivo', amountCents: half }, { method: 'tarjeta', amountCents: total - half }] : [{ method: 'efectivo', amountCents: total }];
      const { sale } = await sales.create({ business, lines: [{ unitKey: unit.key, quantity }], payments, expectedTotalCents: total }, actor, {
        requestId: `semilla-dev-venta-${String(created + 1).padStart(4, '0')}`,
        canManage: false,
      });
      last = sale.id;
      created += 1;
    }
  }
  if (last !== null) await sales.cancel(last, { reason: 'Venta ficticia anulada (semilla de desarrollo).' }, actor);
  return { sales: created };
}

/** Mesas ficticias (REQ-F-058, PC-58-2): de «Mesa 1» a «Mesa 6», solo si el catálogo está vacío. */
export async function seedTablesDev({ tables }: { tables: TableRepository }, actor: SaleActor): Promise<{ tables: number }> {
  if ((await tables.list()).length > 0) return { tables: 0 };
  for (let index = 1; index <= 6; index += 1) await tables.create({ name: `Mesa ${index}` }, actor);
  return { tables: 6 };
}
