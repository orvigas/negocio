import { QUANTITY_SCALE, divideRounded, multiplyDecimals } from './decimal.ts';
import type { FieldErrors } from './errors.ts';
import type { InventoryItem } from './item-schema.ts';
import type { StockRow } from './kardex-schema.ts';
import { isOutflowItem, planOutflow, type PlannedOutflow } from './outflow-plan.ts';
import type { RecipeVersion } from './recipe-schema.ts';
import { MAX_QUANTITY } from './units.ts';

/**
 * Plan y costo de un lote de producción (REQ-F-052, RF-T4-1, RN-T4-1, RN-T4-2, DT-T4-6, D-SF-3 y D-SF-4).
 * Puro: recibe el Intermedio, la versión de su receta, los ingredientes y sus existencias, y devuelve lo que
 * el lote descontará, su costo de entrada y los avisos. La vista previa y el registro usan esta misma función,
 * así lo que se ve antes de confirmar es lo que se registra (con las existencias de ese momento).
 *
 * - Un movimiento por artículo ingrediente: si la receta lo repite, sus brutas se suman, y la suma × tandas se
 *   redondea una sola vez a 3 decimales (mitad hacia arriba).
 * - Un ingrediente con existencias (Insumo, Intermedio o Reventa inventariable) sale a su CPP; sin CPP sale sin
 *   costo y deja el lote «Costo incompleto» (DT-T4-6). Un Intermedio ingrediente se descuenta de su propia
 *   existencia: su receta no se vuelve a explotar.
 * - Un ingrediente no inventariable no genera movimiento y aporta su costo de referencia; sin él, cuenta como
 *   ingrediente sin costo.
 * - Costo de entrada = Σ valores con costo / cantidad real, con 4 decimales y mitad hacia arriba. Sin ningún
 *   costo, entra a 0.0000 (consecuencia de P-T4-4).
 */

/** Salida de un ingrediente del lote: la regla común de outflow-plan.ts (también la usa la venta, REQ-F-056). */
export type ProductionIngredient = PlannedOutflow;

export interface ProductionPlan {
  item: InventoryItem;
  version: RecipeVersion;
  batches: bigint;
  /** Rendimiento × tandas (escala 3). */
  expectedQuantity: bigint;
  actualQuantity: bigint;
  ingredients: ProductionIngredient[];
  /** Costo por unidad base de la entrada (escala 4). */
  entryUnitCost: bigint;
  /** Valor de la entrada = Σ valores con costo (escala 4): también es el total del documento (DT-T4-5). */
  entryValue: bigint;
  /** Nombres de los ingredientes sin costo, sin repetir. */
  missing: string[];
  costIncomplete: boolean;
}

const QUANTITY_UNIT = 10n ** BigInt(QUANTITY_SCALE);

/** Motivo por el que el artículo no admite un lote (RN-T4-1 y DT-T4-3), o null. */
export function productionItemProblem(item: InventoryItem | null | undefined): string | null {
  if (!item) return 'El artículo no existe.';
  if (item.kind === 'parent') return 'Un artículo padre no se produce: elige una de sus variantes.';
  if (item.type !== 'intermedio') return 'Solo se registran lotes de Intermedios.';
  if (!item.inventoriable) return 'El Intermedio no es inventariable: no lleva existencias.';
  if (!item.active) return 'El artículo está inactivo.';
  return null;
}

export interface PlanProductionInput {
  item: InventoryItem;
  version: RecipeVersion;
  /** Ingredientes de la versión, por id. */
  ingredients: ReadonlyMap<number, InventoryItem>;
  /** Existencias de los ingredientes (las que faltan cuentan como 0 y sin costo). */
  stocks: ReadonlyMap<number, StockRow>;
  batches: bigint;
  actualQuantity: bigint;
}

/** Plan del lote, o los errores por campo (`batches`, `actualQuantity`, `recipeVersionId`). */
export function planProduction({ item, version, ingredients, stocks, batches, actualQuantity }: PlanProductionInput): { plan: ProductionPlan } | { errors: FieldErrors } {
  const errors: FieldErrors = {};
  const expectedQuantity = multiplyDecimals(version.yieldQuantity, QUANTITY_SCALE, batches, QUANTITY_SCALE, QUANTITY_SCALE);
  if (expectedQuantity > MAX_QUANTITY) errors.batches = 'Con esas tandas, la cantidad esperada supera el máximo que se puede guardar.';

  // D-SF-3: una salida por artículo, en el orden de su primera aparición en la receta.
  const gross = new Map<number, bigint>();
  for (const line of version.lines) gross.set(line.ingredientId, (gross.get(line.ingredientId) ?? 0n) + line.grossBaseQuantity);

  const list: ProductionIngredient[] = [];
  const missing: string[] = [];
  let entryValue = 0n;
  for (const [itemId, perBatch] of gross) {
    const ingredient = ingredients.get(itemId);
    if (!isOutflowItem(ingredient)) {
      // El guardado de la receta ya lo impide (RN-T2-3): defensa ante datos inconsistentes.
      errors.recipeVersionId = 'La receta tiene un ingrediente que no se puede descontar: revisa la receta.';
      continue;
    }
    const quantity = multiplyDecimals(perBatch, QUANTITY_SCALE, batches, QUANTITY_SCALE, QUANTITY_SCALE);
    if (quantity <= 0n) {
      errors.batches = `Con esas tandas, el consumo de «${ingredient.name}» es menor que 0.001: aumenta las tandas.`;
      continue;
    }
    if (quantity > MAX_QUANTITY) {
      errors.batches = `Con esas tandas, el consumo de «${ingredient.name}» supera el máximo que se puede guardar.`;
      continue;
    }
    const outflow = planOutflow(ingredient, quantity, stocks);
    if (outflow.value === null) {
      if (!missing.includes(ingredient.name)) missing.push(ingredient.name);
    } else entryValue += outflow.value;
    list.push(outflow);
  }
  if (Object.keys(errors).length > 0) return { errors };
  // D-SF-4 (CA-1: 100.0000 / 3.800 = 26.3158): el valor (escala 4) entre la cantidad (escala 3), a escala 4.
  const entryUnitCost = divideRounded(entryValue * QUANTITY_UNIT, actualQuantity);
  return {
    plan: { item, version, batches, expectedQuantity, actualQuantity, ingredients: list, entryUnitCost, entryValue, missing, costIncomplete: missing.length > 0 },
  };
}
