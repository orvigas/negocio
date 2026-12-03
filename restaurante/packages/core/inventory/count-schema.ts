import type { InventoryItem } from './item-schema.ts';
import { stockItemProblem } from './kardex-schema.ts';

/**
 * Conteos físicos del inventario (REQ-F-052, T4, RF-T4-4, RN-T4-4 y RN-T4-5): estados, motivos de la
 * diferencia y la forma de los datos que guarda el store. Los estados y los motivos se guardan como
 * VARCHAR: esta lista es la única fuente (DT-T3-1).
 *
 * - Solo hay un conteo abierto a la vez (PV-T4-4): el store lo garantiza con una clave única que vale 1
 *   mientras el conteo está abierto y NULL después (`open_slot`).
 * - El conteo no es ciego: cada línea guarda la existencia teórica del momento de la captura.
 * - Al aplicar, diferencia = contado − existencia teórica al capturar, y se aplica sobre la existencia de
 *   ese momento (RN-T4-4): los movimientos posteriores a la captura no se pierden ni se duplican.
 */

export const COUNT_STATUSES = Object.freeze(['abierto', 'aplicado', 'cancelado'] as const);
export type CountStatus = (typeof COUNT_STATUSES)[number];

/** Motivos de una diferencia (P-T4-2). `otro` exige nota. */
export const COUNT_REASONS = Object.freeze(['consumo_no_registrado', 'merma_no_registrada', 'error_captura', 'otro'] as const);
export type CountReason = (typeof COUNT_REASONS)[number];

/** Artículos por página de la captura (DT-T4-1). */
export const COUNT_PAGE_SIZE = 50;
export const COUNT_NOTE_MAX = 400;

/** Cabecera de un conteo, tal como se guarda. */
export interface InventoryCount {
  id: number;
  /** De COUNT_STATUSES (texto: puede venir de una versión posterior). */
  status: string;
  /** null: todo el inventario. */
  categoryId: number | null;
  openedAt: Date;
  openedById: number | null;
  openedByName: string;
  closedAt: Date | null;
  closedById: number | null;
  closedByName: string | null;
  /** Documento Conteo generado al aplicar; null si no hubo diferencias (o si no está aplicado). */
  documentId: number | null;
  version: number;
}

export type NewInventoryCount = Omit<InventoryCount, 'id' | 'version'>;

/** Línea capturada de un conteo. Cantidades con escala 3, en la unidad base del artículo. */
export interface CountLine {
  countId: number;
  itemId: number;
  countedQuantity: bigint;
  /** Cantidad y unidad tal como se capturaron. */
  enteredQuantity: bigint;
  enteredUnit: string;
  /** Existencia del artículo en el momento de la captura (el conteo no es ciego). */
  theoreticalQuantity: bigint;
  /** Motivo de la diferencia; se guarda al aplicar (null si la diferencia es 0 o el conteo no se aplicó). */
  reason: string | null;
  note: string | null;
  capturedAt: Date;
  capturedById: number | null;
  capturedByName: string;
}

export const countDifference = (line: Pick<CountLine, 'countedQuantity' | 'theoreticalQuantity'>): bigint => line.countedQuantity - line.theoreticalQuantity;

/** ¿El artículo entra en el alcance del conteo? Activo, con existencias y, si el conteo es de una categoría, de ella (DT-T4-3). */
export const countableItem = (item: InventoryItem, categoryId: number | null): boolean => stockItemProblem(item, false) === null && (categoryId === null || item.categoryId === categoryId);

/** Orden de las líneas (revisión y documento): por nombre del artículo y, a igual nombre, por id. */
export function compareCountLines(a: { itemId: number }, b: { itemId: number }, names: ReadonlyMap<number, string>): number {
  return (names.get(a.itemId) ?? '').localeCompare(names.get(b.itemId) ?? '', 'es') || a.itemId - b.itemId;
}
