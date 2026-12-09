import { z } from 'zod';

import { ADMIN_API_PREFIX } from './admin.ts';
import { INVENTORY_ITEM_KINDS, INVENTORY_ITEM_TYPES, INVENTORY_UNITS, costText } from './inventory.ts';
import { kardexDocumentSchema, kardexMovementSchema } from './inventory-kardex.ts';
import { INVENTORY_COST_SOURCES, missingCostSchema } from './inventory-recipes.ts';

/**
 * Contrato de los reportes del inventario (REQ-F-053, T5) en `/api/v1/admin/inventario/reportes`: solo
 * lectura (GET) y solo administradores y gerentes (403 `FORBIDDEN_ROLE` a Cocina y al editor).
 *
 * - Filtros en la query, con claves en español: `desde` y `hasta` (`AAAA-MM-DD`, días de BUSINESS_TIMEZONE;
 *   por defecto, del día 1 del mes en curso a hoy; como mucho 366 días), `articulo`, `categoria`, `tipo`,
 *   `usuario`, `documento`, `proveedor`, `motivo`, `fecha` y `pagina`. Un filtro inválido o un id que no existe es un
 *   422 `VALIDATION_FAILED` con `fields` por parámetro (sin datos parciales). Los parámetros desconocidos se
 *   ignoran.
 * - Kardex filtrable y valorización usan la fecha de registro; compras, precios, mermas y consumo, la fecha del hecho;
 *   los escandallos, hoy o el cierre de un día pasado.
 * - Cantidades con 3 decimales, costos con 4 y valores e importes con 2 (ya redondeados una vez: los
 *   subtotales y totales son la suma de las filas, DT-T3-8). Un costo que falta es `null`, nunca 0.
 */

const REPORTS_PREFIX = `${ADMIN_API_PREFIX}/inventario/reportes`;

export const inventoryReportPaths = Object.freeze({
  options: `${REPORTS_PREFIX}/opciones`,
  kardex: `${REPORTS_PREFIX}/kardex`,
  valuation: `${REPORTS_PREFIX}/valorizacion`,
  purchases: `${REPORTS_PREFIX}/compras`,
  prices: (itemId: number) => `${REPORTS_PREFIX}/precios/${itemId}`,
  waste: `${REPORTS_PREFIX}/mermas`,
  consumption: `${REPORTS_PREFIX}/consumo`,
  costSheets: `${REPORTS_PREFIX}/escandallos`,
  costSheet: (itemId: number) => `${REPORTS_PREFIX}/escandallos/${itemId}`,
});

const id = z.number().int().positive();
const businessDay = z.string().regex(/^\d{4}-\d{2}-\d{2}$/);
const quantityText = z.string().regex(/^-?\d+\.\d{3}$/);
const valueText = z.string().regex(/^-?\d+\.\d{2}$/);
const signedCostText = z.string().regex(/^-?\d+\.\d{4}$/);
const page = z.object({ number: id, size: id, total: z.number().int().nonnegative() });
const range = z.object({ from: businessDay, to: businessDay });
const reportItemSchema = z.object({ id, name: z.string(), kind: z.enum(INVENTORY_ITEM_KINDS), type: z.enum(INVENTORY_ITEM_TYPES), baseUnit: z.enum(INVENTORY_UNITS).nullable(), active: z.boolean() });

/** Opciones de los filtros: artículos con existencias (también inactivos), categorías, proveedores y autores. */
export const reportOptionsResponseSchema = z.object({
  items: z.array(reportItemSchema),
  categories: z.array(z.object({ id, name: z.string(), active: z.boolean() })),
  suppliers: z.array(z.object({ id, name: z.string(), active: z.boolean() })),
  authors: z.array(z.object({ id, name: z.string() })),
  today: businessDay,
});
export type ReportOptionsResponse = z.infer<typeof reportOptionsResponseSchema>;

/** Kardex filtrable (RF-T5-2): en orden de registro; con un solo artículo, su existencia al inicio y al final. */
export const kardexReportResponseSchema = z.object({
  range,
  lines: z.array(kardexMovementSchema.extend({ itemName: z.string(), baseUnit: z.enum(INVENTORY_UNITS).nullable(), occurredOn: businessDay, costIncomplete: z.boolean() })),
  page,
  balance: z.object({ item: reportItemSchema, opening: quantityText, closing: quantityText }).nullable(),
});
export type KardexReportResponse = z.infer<typeof kardexReportResponseSchema>;
export type KardexReportLine = KardexReportResponse['lines'][number];

const valuationGroupSchema = z.object({ key: z.string(), name: z.string(), count: z.number().int().nonnegative(), positiveValue: valueText, negativeValue: valueText, noCostCount: z.number().int().nonnegative() });
export type ValuationGroup = z.infer<typeof valuationGroupSchema>;

/** Valorización (RF-T5-3): actual (`date: null`) o al cierre de un día pasado, con subtotales y totales. */
export const valuationReportResponseSchema = z.object({
  date: businessDay.nullable(),
  today: businessDay,
  entries: z.array(z.object({ item: reportItemSchema, categoryName: z.string(), quantity: quantityText, avgCost: costText.nullable(), value: valueText.nullable(), negative: z.boolean(), noCost: z.boolean() })),
  byCategory: z.array(valuationGroupSchema),
  byType: z.array(valuationGroupSchema),
  totals: z.object({ positiveValue: valueText, negativeValue: valueText, noCostCount: z.number().int().nonnegative() }),
  page,
});
export type ValuationReportResponse = z.infer<typeof valuationReportResponseSchema>;

/** Compras (RF-T5-4) por fecha del hecho; `amount` es la suma de los importes de sus líneas. */
export const purchaseReportResponseSchema = z.object({
  range,
  rows: z.array(z.object({ document: kardexDocumentSchema, amount: valueText, reversed: z.boolean() })),
  page,
});
export type PurchaseReportResponse = z.infer<typeof purchaseReportResponseSchema>;

/** Evolución del precio de compra de un artículo (RF-T5-4), en orden cronológico. */
export const priceHistoryResponseSchema = z.object({
  item: reportItemSchema,
  range,
  entries: z.array(
    z.object({
      documentId: id,
      occurredOn: businessDay,
      supplier: z.string().nullable(),
      quantity: quantityText,
      unitCost: costText.nullable(),
      reversed: z.boolean(),
      /** Frente a la compra vigente anterior; `percent` con 2 decimales (null si la anterior costó 0). */
      variation: z.object({ amount: signedCostText, percent: valueText.nullable() }).nullable(),
    }),
  ),
});
export type PriceHistoryResponse = z.infer<typeof priceHistoryResponseSchema>;

/** `value` null: todas las líneas de la celda son sin costo («Sin costo», nunca 0; RN-T5-5). */
const costValue = valueText.nullable();
const amountSchema = z.object({ quantity: quantityText, value: costValue, noCostLines: z.number().int().nonnegative() });
export type ReportAmount = z.infer<typeof amountSchema>;

/** Mermas (RF-T5-5): filas por motivo y artículo (cantidad perdida y valor al costo de salida), subtotales por motivo y por artículo, y total. */
export const wasteReportResponseSchema = z.object({
  range,
  rows: z.array(amountSchema.extend({ reason: z.string(), item: reportItemSchema })),
  byReason: z.array(z.object({ reason: z.string(), count: z.number().int().nonnegative(), value: costValue, noCostLines: z.number().int().nonnegative() })),
  byItem: z.array(z.object({ item: reportItemSchema, value: costValue, noCostLines: z.number().int().nonnegative() })),
  total: z.object({ value: costValue, noCostLines: z.number().int().nonnegative() }),
});
export type WasteReportResponse = z.infer<typeof wasteReportResponseSchema>;

/** Consumo de los insumos clave (RF-T5-6): columnas por tipo (`sale`: ventas, REQ-F-056); las diferencias, aparte del total. */
export const consumptionReportResponseSchema = z.object({
  range,
  rows: z.array(
    z.object({
      item: reportItemSchema.extend({ inventoriable: z.boolean() }),
      production: amountSchema,
      waste: amountSchema,
      internalUse: amountSchema,
      differences: amountSchema,
      sale: amountSchema,
      total: amountSchema,
    }),
  ),
  totals: z.object({ production: amountSchema, waste: amountSchema, internalUse: amountSchema, sale: amountSchema, differences: amountSchema, total: amountSchema }),
});
export type ConsumptionReportResponse = z.infer<typeof consumptionReportResponseSchema>;

/** Tipos que lista el escandallo (RF-T5-8). */
export const COST_SHEET_TYPES = Object.freeze(['compuesto', 'intermedio'] as const);
const costSheetVersion = z.object({ id, number: id, validFrom: z.string() });
const unsignedQuantity = z.string().regex(/^\d+\.\d{3}$/);
/** Costo de una receta (RN-T5-6): total y por unidad base con 4 decimales, o null con los ingredientes que lo impiden. */
const costSheetCost = { yieldQuantity: unsignedQuantity, total: costText.nullable(), unitCost: costText.nullable(), missing: z.array(missingCostSchema) };

/** Escandallos (RF-T5-8): `date` null es hoy (el costo de la pantalla de la receta, CA-10). */
export const costSheetListResponseSchema = z.object({
  date: businessDay.nullable(),
  type: z.enum(COST_SHEET_TYPES),
  entries: z.array(z.object({ item: reportItemSchema, version: costSheetVersion, ...costSheetCost })),
  page,
});
export type CostSheetListResponse = z.infer<typeof costSheetListResponseSchema>;

/** Escandallo de un artículo por ingrediente. `current` null: no tenía receta vigente en esa fecha. */
export const costSheetDetailResponseSchema = z.object({
  date: businessDay.nullable(),
  item: reportItemSchema,
  current: z
    .object({
      version: costSheetVersion,
      ...costSheetCost,
      lines: z.array(z.object({ ingredient: reportItemSchema, grossQuantity: unsignedQuantity, unitCost: costText.nullable(), source: z.enum(INVENTORY_COST_SOURCES), cost: costText.nullable() })),
    })
    .nullable(),
});
export type CostSheetDetailResponse = z.infer<typeof costSheetDetailResponseSchema>;

/** Query de las mermas. */
export interface WasteReportFilter {
  from?: string;
  to?: string;
  itemId?: string;
  categoryId?: string;
  reason?: string;
  actorId?: string;
}

/** Query del Kardex filtrable. */
export interface KardexReportFilter {
  from?: string;
  to?: string;
  itemId?: string;
  categoryId?: string;
  type?: string;
  actorId?: string;
  documentId?: string;
  page?: string;
}

/** Query de las compras. */
export interface PurchaseReportFilter {
  from?: string;
  to?: string;
  supplierId?: string;
  itemId?: string;
  page?: string;
}
