import type { InventoryItem } from './item-schema.ts';
import { lineValue } from './kardex-math.ts';
import { STOCK_ITEM_TYPES, type StockRow } from './kardex-schema.ts';

/**
 * Valoración de una salida por receta (REQ-F-052, RN-T4-2 y DT-T4-6; REQ-F-056, RF-4 y DT-5): la regla común
 * del lote de producción y de la venta. Pura.
 *
 * - Un artículo con existencias (Insumo, Intermedio o Reventa inventariable) sale a su CPP; sin CPP sale sin
 *   costo (el documento queda «Costo incompleto»). Un Intermedio sale de su propia existencia: su receta no se
 *   vuelve a explotar (P-1 de REQ-F-056).
 * - Un no inventariable no genera movimiento y aporta su costo de referencia; sin él, cuenta como sin costo.
 * - Se permite la existencia negativa (PV-2): se señala con `negative`.
 */

export interface PlannedOutflow {
  itemId: number;
  name: string;
  baseUnit: string | null;
  /** Consumo en la unidad base del artículo (escala 3, positivo). */
  quantity: bigint;
  /** true: sale del Kardex; false: no inventariable (aporta su costo de referencia, sin movimiento). */
  inventoriable: boolean;
  active: boolean;
  /** CPP (o costo de referencia de un no inventariable), escala 4; null: sin costo. */
  unitCost: bigint | null;
  /** Valor del consumo, escala 4; null: sin costo. */
  value: bigint | null;
  /** Existencia después de la salida; null en un no inventariable. */
  balanceAfter: bigint | null;
  /** La existencia quedará negativa (PV-2: se permite y se señala). */
  negative: boolean;
}

/** ¿El artículo lleva existencias? (no padre, inventariable y de un tipo con existencias). */
export const holdsStock = (item: InventoryItem): boolean => item.kind !== 'parent' && item.inventoriable && (STOCK_ITEM_TYPES as readonly string[]).includes(item.type);

/** ¿El artículo puede salir por receta? (no padre y de un tipo con existencias: no un Compuesto). */
export const isOutflowItem = (item: InventoryItem | undefined): item is InventoryItem =>
  item !== undefined && item.kind !== 'parent' && (STOCK_ITEM_TYPES as readonly string[]).includes(item.type);

/** Salida de `quantity` (escala 3, > 0) del artículo, valorada con la existencia de ese momento. */
export function planOutflow(item: InventoryItem, quantity: bigint, stocks: ReadonlyMap<number, StockRow>): PlannedOutflow {
  const inventoriable = holdsStock(item);
  const row = inventoriable ? stocks.get(item.id) : undefined;
  const unitCost = inventoriable ? (row?.avgCost ?? null) : item.referenceCost;
  const value = unitCost === null ? null : lineValue(quantity, unitCost);
  const balanceAfter = inventoriable ? (row?.quantity ?? 0n) - quantity : null;
  return { itemId: item.id, name: item.name, baseUnit: item.baseUnit, quantity, inventoriable, active: item.active, unitCost, value, balanceAfter, negative: balanceAfter !== null && balanceAfter < 0n };
}
