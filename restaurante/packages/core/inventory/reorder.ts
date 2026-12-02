import { parseDecimal } from './decimal.ts';
import type { FieldErrors } from './errors.ts';
import type { InventoryItem } from './item-schema.ts';
import { STOCK_ITEM_TYPES } from './kardex-schema.ts';

/**
 * Mínimo, punto de reorden y estado de reposición (REQ-F-052, T4, RF-T4-5, RF-T4-6 y RN-T4-6). El estado
 * se calcula al consultar, sin guardarlo ni cachearlo (CA-12).
 *
 * - Crítico: existencia < 0 (aunque no haya umbrales) o existencia ≤ mínimo (si hay mínimo).
 * - Por reordenar: no es Crítico y existencia ≤ punto de reorden (si hay punto de reorden).
 * - Déficit (orden de la lista): punto de reorden − existencia; sin punto de reorden, mínimo − existencia;
 *   sin ninguno (un negativo sin umbrales), −existencia.
 */

export const REORDER_STATUSES = Object.freeze(['critical', 'reorder'] as const);
export type ReorderStatus = (typeof REORDER_STATUSES)[number];

export interface Thresholds {
  /** Escala 3; null: sin mínimo. */
  minQuantity: bigint | null;
  /** Escala 3; null: sin punto de reorden. */
  reorderPoint: bigint | null;
}

export function reorderStatus(quantity: bigint, { minQuantity, reorderPoint }: Thresholds): ReorderStatus | null {
  if (quantity < 0n || (minQuantity !== null && quantity <= minQuantity)) return 'critical';
  if (reorderPoint !== null && quantity <= reorderPoint) return 'reorder';
  return null;
}

export function reorderDeficit(quantity: bigint, { minQuantity, reorderPoint }: Thresholds): bigint {
  const target = reorderPoint ?? minQuantity ?? 0n;
  return target - quantity;
}

/** Orden de la lista Por reordenar: Críticos primero; en cada grupo, déficit de mayor a menor; después, nombre. */
export function compareReorder(a: { status: ReorderStatus; deficit: bigint; name: string; id: number }, b: { status: ReorderStatus; deficit: bigint; name: string; id: number }): number {
  if (a.status !== b.status) return a.status === 'critical' ? -1 : 1;
  if (a.deficit !== b.deficit) return a.deficit > b.deficit ? -1 : 1;
  return a.name.localeCompare(b.name, 'es') || a.id - b.id;
}

/** ¿El artículo admite umbrales? Solo los que llevan existencias: ni padres, ni Compuestos, ni no inventariables. */
export const thresholdsAllowed = (item: Pick<InventoryItem, 'kind' | 'type' | 'inventoriable'>): boolean =>
  item.kind !== 'parent' && item.inventoriable && (STOCK_ITEM_TYPES as readonly string[]).includes(item.type);

const isBlank = (raw: unknown): boolean => raw === undefined || raw === null || (typeof raw === 'string' && raw.trim() === '');

/** Un umbral: vacío o null es «sin umbral»; si no, ≥ 0 con 3 decimales como máximo. */
function readThreshold(raw: unknown, field: string, errors: FieldErrors): bigint | null {
  if (isBlank(raw)) return null;
  const parsed = parseDecimal(raw);
  if (!parsed.ok) {
    errors[field] = parsed.error;
    return null;
  }
  return parsed.value;
}

/**
 * Umbrales de la entrada (`minQuantity` y `reorderPoint`); los ausentes conservan `current`. Valida el
 * formato, la regla reorden ≥ mínimo y que el artículo los admita (`allowed`).
 */
export function readThresholds(input: { minQuantity?: unknown; reorderPoint?: unknown }, current: Thresholds, allowed: boolean, errors: FieldErrors): Thresholds {
  // Solo los dos umbrales: `current` puede ser el artículo entero.
  const next: Thresholds = { minQuantity: current.minQuantity, reorderPoint: current.reorderPoint };
  if (input.minQuantity !== undefined) next.minQuantity = readThreshold(input.minQuantity, 'minQuantity', errors);
  if (input.reorderPoint !== undefined) next.reorderPoint = readThreshold(input.reorderPoint, 'reorderPoint', errors);
  if (!allowed) {
    const message = 'Solo un artículo con existencias lleva mínimo y punto de reorden.';
    if (input.minQuantity !== undefined && next.minQuantity !== null) errors.minQuantity = message;
    if (input.reorderPoint !== undefined && next.reorderPoint !== null) errors.reorderPoint = message;
    return next;
  }
  if (!errors.minQuantity && !errors.reorderPoint && next.minQuantity !== null && next.reorderPoint !== null && next.reorderPoint < next.minQuantity) {
    errors.reorderPoint = 'El punto de reorden debe ser mayor o igual que el mínimo.';
  }
  return next;
}
