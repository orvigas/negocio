import { MAX_QUANTITY, divideRounded, isOutflowItem, lineValue, planOutflow, type InventoryItem, type PlannedOutflow, type RecipeVersion, type StockRow } from '../inventory/index.ts';
import { SALE_MAX_TOTAL_CENTS, type NoDiscountReason, type SaleLink, type SaleUnit } from './sale-schema.ts';

/**
 * Descuento por receta de una venta (REQ-F-056, RF-4, RF-5, P-1, DA-3, DT-5 y DT-6). Puro: la vista previa y
 * el registro usan esta misma función.
 *
 * - Por línea: unidades × cantidad del enlace (en la unidad base del artículo). Reventa o Intermedio salen de
 *   su propia existencia (P-1); un Compuesto explota su receta vigente: bruta × cantidad ÷ rendimiento.
 * - Un enlace a un padre exige elegir una de sus variantes activas (DA-3, CA-4).
 * - Una salida por artículo y por venta: el consumo de todas las líneas se suma como fracción exacta y se
 *   redondea una sola vez a 3 decimales, mitad hacia arriba (CA-3). Se valora con outflow-plan (CPP del
 *   momento, «Costo incompleto», no inventariable y saldo negativo), la regla de los lotes.
 * - Nunca se bloquea por el inventario (RF-5): sin enlace, sin receta vigente o con el artículo inactivo, la
 *   línea queda «Sin descuento» y no mueve nada.
 * - Costo por línea: su propio consumo, redondeado y valorado por artículo. El costo de la venta es la suma de
 *   sus líneas; puede diferir del total del documento del Kardex en fracciones de 0.0001 (DT-5).
 */

/** Fracción no negativa en unidades de escala 3 (numerador / denominador). */
interface Fraction {
  num: bigint;
  den: bigint;
}

const gcd = (a: bigint, b: bigint): bigint => {
  let [x, y] = [a < 0n ? -a : a, b];
  while (y !== 0n) [x, y] = [y, x % y];
  return x === 0n ? 1n : x;
};
const add = (a: Fraction, b: Fraction): Fraction => {
  const num = a.num * b.den + b.num * a.den;
  const den = a.den * b.den;
  const divisor = gcd(num, den);
  return { num: num / divisor, den: den / divisor };
};
const roundFraction = (value: Fraction): bigint => divideRounded(value.num, value.den);

export interface SalePlanRequestLine {
  /** Posición de la línea en la petición (errores `lines.N.campo`). */
  index: number;
  unit: SaleUnit;
  quantity: number;
  /** Variante del artículo elegida (solo si el enlace es a un padre). */
  variantItemId: number | null;
}

export interface SalePlanInput {
  lines: readonly SalePlanRequestLine[];
  links: ReadonlyMap<string, SaleLink>;
  /** Artículos enlazados, variantes de los padres enlazados e ingredientes de las recetas, por id. */
  items: ReadonlyMap<number, InventoryItem>;
  /** Versión vigente de la receta de cada Compuesto (null o ausente: sin receta vigente). */
  recipes: ReadonlyMap<number, RecipeVersion | null>;
  /** Existencias bloqueadas (las que faltan cuentan como 0 y sin costo). */
  stocks: ReadonlyMap<number, StockRow>;
}

export interface SaleLinePlanConsumption {
  itemId: number;
  name: string;
  baseUnit: string | null;
  quantity: bigint;
}

export interface SaleLinePlan {
  index: number;
  unit: SaleUnit;
  quantity: number;
  amountCents: number;
  itemId: number | null;
  linkQuantity: bigint | null;
  variantItemId: number | null;
  recipeVersionId: number | null;
  noDiscountReason: NoDiscountReason | null;
  /** Consumo propio de la línea por artículo (redondeado por línea; informativo). */
  consumption: SaleLinePlanConsumption[];
  costValue: bigint | null;
  costIncomplete: boolean;
}

export interface SalePlan {
  lines: SaleLinePlan[];
  /** Una salida por artículo (inventariables y no inventariables), en el orden de su primera aparición. */
  outflows: PlannedOutflow[];
  totalCents: number;
  costTotal: bigint;
  costIncomplete: boolean;
  noDiscount: boolean;
  /** Nombres de los artículos sin costo, sin repetir. */
  missing: string[];
}

export type SalePlanResult = { plan: SalePlan } | { errors: Record<string, string> };

/** Artículo efectivo de la línea (la variante si el enlace es a un padre), o el motivo de error o de «Sin descuento». */
function resolveItem(line: SalePlanRequestLine, link: SaleLink | undefined, items: ReadonlyMap<number, InventoryItem>): { item: InventoryItem } | { reason: NoDiscountReason } | { error: string } {
  if (!link) return line.variantItemId === null ? { reason: 'sin_enlace' } : { error: 'Esta unidad no lleva variante.' };
  const linked = items.get(link.itemId);
  if (!linked) return { reason: 'sin_enlace' };
  if (linked.kind !== 'parent') {
    if (line.variantItemId !== null) return { error: 'Esta unidad no lleva variante.' };
    return linked.active ? { item: linked } : { reason: 'articulo_inactivo' };
  }
  if (!linked.active) return { reason: 'articulo_inactivo' };
  if (line.variantItemId === null) return { error: 'Elige la variante.' };
  const variant = items.get(line.variantItemId);
  if (!variant || variant.parentId !== linked.id) return { error: 'Elige una variante de la lista.' };
  if (!variant.active) return { error: 'Esa variante está inactiva: elige otra.' };
  return { item: variant };
}

export function planSale({ lines, links, items, recipes, stocks }: SalePlanInput): SalePlanResult {
  const errors: Record<string, string> = {};
  const total = new Map<number, Fraction>();
  const perLine: { line: SaleLinePlan; consumption: Map<number, Fraction> }[] = [];
  let totalCents = 0;

  for (const line of lines) {
    const amountCents = line.unit.priceCents * line.quantity;
    totalCents += amountCents;
    const link = links.get(line.unit.key);
    const base: SaleLinePlan = {
      index: line.index,
      unit: line.unit,
      quantity: line.quantity,
      amountCents,
      itemId: link?.itemId ?? null,
      linkQuantity: link?.quantity ?? null,
      variantItemId: line.variantItemId,
      recipeVersionId: null,
      noDiscountReason: null,
      consumption: [],
      costValue: null,
      costIncomplete: false,
    };
    const resolved = resolveItem(line, link, items);
    if ('error' in resolved) {
      errors[`lines.${line.index}.variant`] = resolved.error;
      continue;
    }
    if ('reason' in resolved) {
      perLine.push({ line: { ...base, noDiscountReason: resolved.reason }, consumption: new Map() });
      continue;
    }
    const { item } = resolved;
    // `link` existe: resolveItem solo devuelve un artículo con enlace.
    const sold = BigInt(line.quantity) * (link?.quantity ?? 0n);
    const consumption = new Map<number, Fraction>();
    let recipeVersionId: number | null = null;
    if (item.type === 'compuesto') {
      const version = recipes.get(item.id) ?? null;
      if (!version || version.yieldQuantity <= 0n) {
        perLine.push({ line: { ...base, noDiscountReason: 'sin_receta' }, consumption });
        continue;
      }
      recipeVersionId = version.id;
      for (const recipeLine of version.lines) {
        const share: Fraction = { num: recipeLine.grossBaseQuantity * sold, den: version.yieldQuantity };
        const previous = consumption.get(recipeLine.ingredientId);
        consumption.set(recipeLine.ingredientId, previous ? add(previous, share) : share);
      }
    } else {
      consumption.set(item.id, { num: sold, den: 1n });
    }
    for (const [itemId, share] of consumption) {
      const previous = total.get(itemId);
      total.set(itemId, previous ? add(previous, share) : share);
    }
    perLine.push({ line: { ...base, recipeVersionId }, consumption });
  }

  // Una salida por artículo, con un solo redondeo (CA-3).
  const outflows: PlannedOutflow[] = [];
  const missing: string[] = [];
  const unitCosts = new Map<number, bigint | null>();
  for (const [itemId, share] of total) {
    const item = items.get(itemId);
    const quantity = roundFraction(share);
    if (!isOutflowItem(item)) {
      // El guardado de la receta ya lo impide (RN-T2-3): defensa ante datos inconsistentes.
      unitCosts.set(itemId, null);
      const name = items.get(itemId)?.name;
      if (name !== undefined && !missing.includes(name)) missing.push(name);
      continue;
    }
    if (quantity > MAX_QUANTITY) {
      // DT-13: el error va en cada línea que consume el artículo.
      for (const { line, consumption } of perLine) {
        if (consumption.has(itemId)) errors[`lines.${line.index}`] = `El consumo de «${item.name}» supera el máximo que se puede guardar: divide la venta.`;
      }
      continue;
    }
    if (quantity <= 0n) {
      // Un consumo que se redondea a 0.000 no sale (RN-8) ni cuesta: no es «Costo incompleto».
      unitCosts.set(itemId, 0n);
      continue;
    }
    const outflow = planOutflow(item, quantity, stocks);
    unitCosts.set(itemId, outflow.unitCost);
    if (outflow.unitCost === null && !missing.includes(item.name)) missing.push(item.name);
    outflows.push(outflow);
  }
  if (totalCents > SALE_MAX_TOTAL_CENTS) errors.total = `El total supera el máximo por venta ($${(SALE_MAX_TOTAL_CENTS / 100).toFixed(2)}): divide la venta.`;
  if (Object.keys(errors).length > 0) return { errors };

  let costTotal = 0n;
  const planned = perLine.map(({ line, consumption }): SaleLinePlan => {
    if (line.noDiscountReason !== null) return line;
    let costValue = 0n;
    let costIncomplete = false;
    const list: SaleLinePlanConsumption[] = [];
    for (const [itemId, share] of consumption) {
      const item = items.get(itemId);
      const quantity = roundFraction(share);
      list.push({ itemId, name: item?.name ?? '', baseUnit: item?.baseUnit ?? null, quantity });
      const unitCost = unitCosts.get(itemId) ?? null;
      if (unitCost === null) costIncomplete = true;
      else costValue += lineValue(quantity, unitCost);
    }
    costTotal += costValue;
    return { ...line, consumption: list, costValue, costIncomplete };
  });
  const costIncomplete = planned.some((line) => line.costIncomplete);
  return {
    plan: {
      lines: planned.sort((a, b) => a.index - b.index),
      outflows,
      totalCents,
      costTotal,
      costIncomplete,
      noDiscount: planned.some((line) => line.noDiscountReason !== null),
      missing,
    },
  };
}
