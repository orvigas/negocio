import { z } from 'zod';

import { ADMIN_API_PREFIX } from './admin.ts';
import { INVENTORY_ITEM_TYPES, INVENTORY_UNITS, packagingUnitSchema } from './inventory.ts';

/**
 * Contrato de los conteos físicos del inventario (REQ-F-052, T4, RF-T4-4 y RN-T4-4) en
 * `/api/v1/admin/inventario/conteos`. Solo administradores y gerentes: Cocina recibe 403 `FORBIDDEN_ROLE`
 * (P-8, CA-18). Las escrituras llevan el token CSRF.
 *
 *   GET  /conteos?pagina=                -> { counts, page }
 *   POST /conteos                        (Idempotency-Key) { categoryId } -> 201 { count }; 409 COUNT_ALREADY_OPEN (con `countId`)
 *   GET  /conteos/:id                    -> { count, lines }   (lo capturado, con su diferencia)
 *   GET  /conteos/:id/captura?pagina=    -> { count, entries, page, captured }   (50 artículos del alcance actual)
 *   POST /conteos/:id/captura            { lines: [{ itemId, quantity, unit }] } -> { count, captured }
 *   POST /conteos/:id/aplicar            { lines: [{ itemId, reason, note }] } -> 201 { count, documentId } | 200 ya aplicado
 *   POST /conteos/:id/cancelar           {} -> { count }
 *
 * - El conteo no es ciego: cada línea trae la existencia teórica del momento de la captura (`theoreticalQuantity`)
 *   y su diferencia (contado − teórica). Al aplicar, la diferencia se suma a la existencia de ese momento.
 * - Un conteo aplicado o cancelado responde 409 `COUNT_CLOSED` a capturar, aplicar (cancelado) o cancelar; un
 *   conteo aplicado no se revierte (`COUNT_NOT_REVERSIBLE` en la reversión del documento).
 * - 422 `VALIDATION_FAILED` con `fields`: `categoryId`, `lines`, `lines.N.item`, `lines.N.quantity`, `lines.N.unit`,
 *   `lines.N.reason` y `lines.N.note`. En `aplicar`, N es la posición de la línea entre las diferencias, en el orden
 *   de `GET /conteos/:id` (por nombre del artículo).
 * - Sin costos: los importes del documento Conteo se consultan en el detalle del documento.
 */

export const INVENTORY_COUNT_ERROR_CODES = Object.freeze({
  COUNT_NOT_FOUND: 'COUNT_NOT_FOUND',
  /** Ya hay un conteo abierto (trae `countId`). */
  COUNT_ALREADY_OPEN: 'COUNT_ALREADY_OPEN',
  /** El conteo está aplicado o cancelado: ya no se modifica. */
  COUNT_CLOSED: 'COUNT_CLOSED',
} as const);

/** Estados y motivos (copia de core; REQ-F-052, P-T4-2). `otro` exige nota. */
export const INVENTORY_COUNT_STATUSES = Object.freeze(['abierto', 'aplicado', 'cancelado'] as const);
export const INVENTORY_COUNT_REASONS = Object.freeze(['consumo_no_registrado', 'merma_no_registrada', 'error_captura', 'otro'] as const);

const INVENTORY_PREFIX = `${ADMIN_API_PREFIX}/inventario`;

export const inventoryCountPaths = Object.freeze({
  counts: `${INVENTORY_PREFIX}/conteos`,
  count: (id: number) => `${INVENTORY_PREFIX}/conteos/${id}`,
  capture: (id: number) => `${INVENTORY_PREFIX}/conteos/${id}/captura`,
  apply: (id: number) => `${INVENTORY_PREFIX}/conteos/${id}/aplicar`,
  cancel: (id: number) => `${INVENTORY_PREFIX}/conteos/${id}/cancelar`,
});

const id = z.number().int().positive();
const isoDate = z.string().min(1);
const quantityText = z.string().regex(/^-?\d+\.\d{3}$/);
const page = z.object({ number: id, size: id, total: z.number().int().nonnegative() });
const itemSchema = z.object({ id, name: z.string(), type: z.enum(INVENTORY_ITEM_TYPES), baseUnit: z.enum(INVENTORY_UNITS).nullable(), active: z.boolean() });

export const inventoryCountSchema = z.object({
  id,
  /** Texto: un estado de una versión posterior no rompe la lectura. */
  status: z.string(),
  category: z.object({ id, name: z.string() }).nullable(),
  openedAt: isoDate,
  openedBy: z.string(),
  closedAt: isoDate.nullable(),
  closedBy: z.string().nullable(),
  /** Documento Conteo generado al aplicar; null sin diferencias o sin aplicar. */
  documentId: id.nullable(),
  version: id,
});
export type InventoryCount = z.infer<typeof inventoryCountSchema>;

const countLineSchema = z.object({
  countedQuantity: quantityText,
  enteredQuantity: quantityText,
  enteredUnit: z.string(),
  theoreticalQuantity: quantityText,
  /** Contado − existencia teórica al capturar. */
  difference: quantityText,
  reason: z.string().nullable(),
  note: z.string().nullable(),
  capturedAt: isoDate,
  capturedBy: z.string(),
});

export const inventoryCountListResponseSchema = z.object({ counts: z.array(inventoryCountSchema), page });
export type InventoryCountListResponse = z.infer<typeof inventoryCountListResponseSchema>;

export const inventoryCountResponseSchema = z.object({ count: inventoryCountSchema });
export type InventoryCountResponse = z.infer<typeof inventoryCountResponseSchema>;

export const inventoryCountDetailResponseSchema = z.object({
  count: inventoryCountSchema,
  /** Lo capturado, por nombre del artículo. */
  lines: z.array(countLineSchema.extend({ item: itemSchema })),
});
export type InventoryCountDetailResponse = z.infer<typeof inventoryCountDetailResponseSchema>;
export type InventoryCountLine = InventoryCountDetailResponse['lines'][number];

export const inventoryCountSheetResponseSchema = z.object({
  count: inventoryCountSchema,
  entries: z.array(
    z.object({
      item: itemSchema.extend({ units: z.array(packagingUnitSchema) }),
      /** Existencia de ahora. */
      quantity: quantityText,
      line: countLineSchema.nullable(),
    }),
  ),
  page,
  /** Artículos capturados en todo el conteo. */
  captured: z.number().int().nonnegative(),
});
export type InventoryCountSheetResponse = z.infer<typeof inventoryCountSheetResponseSchema>;

export const inventoryCountCaptureResponseSchema = z.object({ count: inventoryCountSchema, captured: z.number().int().nonnegative() });
export type InventoryCountCaptureResponse = z.infer<typeof inventoryCountCaptureResponseSchema>;

export const inventoryCountApplyResponseSchema = z.object({ count: inventoryCountSchema, documentId: id.nullable(), replayed: z.boolean() });
export type InventoryCountApplyResponse = z.infer<typeof inventoryCountApplyResponseSchema>;

export interface InventoryCountOpenRequest {
  categoryId: number | null;
}
export interface InventoryCountCaptureRequest {
  lines: { itemId: number; quantity: string; unit: string }[];
}
export interface InventoryCountApplyRequest {
  lines: { itemId: number; reason: string; note?: string | null }[];
}
