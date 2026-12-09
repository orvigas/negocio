import type { Product } from '../catalog/index.ts';
import { BUSINESS, type BusinessId } from '../shared/index.ts';
import type { SaleUnit } from './sale-schema.ts';

/**
 * Unidades de venta del menú (REQ-F-056, RF-1, DA-4, DA-5 y DT-8). Puro.
 *
 * - Molotes, platillo: la pieza (precio unitario) y la orden (precio por orden), cada una por separado.
 * - Molotes, bebida, y Birria sin variantes: una unidad con el precio del producto.
 * - Birria con variantes: cada variante, con su precio. Se identifica por su etiqueta normalizada (PT-1 A):
 *   el admin vuelve a crear las variantes en cada edición, así que no tienen otra identidad estable.
 * - Sin precio no se ofrece; un producto eliminado tampoco. «No disponible» se ofrece con marca.
 */

/** Etiqueta de variante normalizada (NFC, recortada, espacios simples y minúsculas). */
export const variantLabelKey = (label: string): string => label.trim().normalize('NFC').replace(/\s+/g, ' ').toLowerCase();

export const pieceKey = (productId: number): string => `p${productId}:pieza`;
export const orderKey = (productId: number): string => `p${productId}:orden`;
export const unitKeyOf = (productId: number): string => `p${productId}:unidad`;
/** La clave cabe en VARCHAR(64): la etiqueta (≤ 40) se recorta por si la normalización la alarga. */
export const variantKey = (productId: number, label: string): string => `p${productId}:v:${[...variantLabelKey(label)].slice(0, 48).join('')}`;

/** Id del producto de una clave de unidad, o null si la clave no tiene la forma esperada. */
export function productIdOfKey(key: unknown): number | null {
  if (typeof key !== 'string' || key.length > 64) return null;
  const match = /^p([1-9]\d{0,9}):(?:pieza|orden|unidad|v:.+)$/u.exec(key);
  if (!match) return null;
  const id = Number(match[1]);
  return Number.isSafeInteger(id) ? id : null;
}

/** Todas las unidades que un producto ofrece hoy (también las de un producto eliminado, para mostrar enlaces). */
export function unitsOfProduct(product: Product): SaleUnit[] {
  const base = { business: product.business, productId: product.id, productName: product.name };
  const units: SaleUnit[] = [];
  if (product.business === BUSINESS.MOLOTES && product.category === 'platillo') {
    if (product.priceCents !== null) units.push({ ...base, key: pieceKey(product.id), kind: 'pieza', label: 'Pieza', priceCents: product.priceCents, available: product.available });
    if (product.orderPriceCents !== null && product.orderQuantity !== null) {
      units.push({ ...base, key: orderKey(product.id), kind: 'orden', label: `Orden de ${product.orderQuantity}`, priceCents: product.orderPriceCents, available: product.available });
    }
    return units;
  }
  if (product.variants.length > 0) {
    const seen = new Set<string>();
    for (const variant of product.variants) {
      const key = variantKey(product.id, variant.label);
      // Dos variantes con la misma etiqueta comparten unidad (PT-1 A): se ofrece la primera.
      if (seen.has(key)) continue;
      seen.add(key);
      units.push({ ...base, key, kind: 'variante', label: variant.label.trim(), priceCents: variant.priceCents, available: product.available && variant.available });
    }
    return units;
  }
  if (product.priceCents !== null) units.push({ ...base, key: unitKeyOf(product.id), kind: 'unidad', label: null, priceCents: product.priceCents, available: product.available });
  return units;
}

/** Unidades que se ofrecen en caja (CA-11): las de los productos no eliminados del negocio, en el orden del menú. */
export function saleUnitsOf(products: readonly Product[], business: BusinessId): SaleUnit[] {
  return products
    .filter((product) => product.business === business && !product.deleted)
    .sort((a, b) => (a.category === b.category ? 0 : a.category === 'platillo' ? -1 : 1) || a.position - b.position || a.id - b.id)
    .flatMap(unitsOfProduct);
}

/** Nombre visible de una unidad: «Producto», «Producto · Pieza». */
export const unitDisplayName = (unit: Pick<SaleUnit, 'productName' | 'label'>): string => (unit.label === null ? unit.productName : `${unit.productName} · ${unit.label}`);
