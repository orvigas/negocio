import { z } from 'zod';

import { ADMIN_API_PREFIX } from './admin.ts';
import { SALE_CASH_ASSIGNMENTS } from './cash.ts';
import { INVENTORY_ITEM_KINDS, INVENTORY_ITEM_TYPES, INVENTORY_UNITS } from './inventory.ts';
import { PUBLIC_BUSINESS_IDS } from './products.ts';

/**
 * Contrato de las ventas (REQ-F-056, E2 T1) en `/api/v1/admin/ventas`. Permisos (la API es la autoridad):
 * Administrador y Gerente, todo; Cajero, vender (`opciones`, `vista-previa` y el alta) y consultar las ventas
 * del día, sin costos; Editor y Cocina, nada (403 `FORBIDDEN_ROLE`). Las escrituras llevan el token CSRF
 * (`X-CSRF-Token`); el alta, además, la clave `Idempotency-Key` del envío (obligatoria).
 *
 *   GET  /opciones?negocio=                       -> unidades de venta del negocio con su precio (sell)
 *   POST /vista-previa                            -> total, importes y, con costos, el descuento previsto (sell)
 *   POST /                                        -> registra la venta: 201 nueva o 200 reenvío (sell)
 *   GET  /?fecha=&negocio=&estado=&pagina=        -> ventas de un día (read_today: solo hoy; read_all)
 *   GET  /:id                                     -> detalle (el Cajero, solo las de hoy)
 *   POST /:id/anulacion                           -> anula con motivo (manage)
 *   GET  /pendientes?desde=&hasta=&pagina=        -> líneas «Sin descuento» o con costo incompleto (manage)
 *   GET  /enlaces?negocio=                        -> unidades de venta con su enlace (manage)
 *   GET  /enlaces/articulos                       -> artículos que se pueden enlazar (manage)
 *   PUT  /enlaces/:clave                          -> crea o cambia el enlace (manage; 409 si cambió)
 *   DELETE /enlaces/:clave?version=               -> quita el enlace (manage)
 *   GET  /enlaces/:clave/historial                -> historial del enlace (manage)
 *
 * Importes en centavos (enteros); cantidades del inventario con 3 decimales y costos con 4, en texto. Sin
 * el permiso de costos, las respuestas usan esquemas sin campos de costo (`costsVisible: false`).
 */

const SALES_PREFIX = `${ADMIN_API_PREFIX}/ventas`;

export const salesPaths = Object.freeze({
  sales: SALES_PREFIX,
  options: `${SALES_PREFIX}/opciones`,
  preview: `${SALES_PREFIX}/vista-previa`,
  sale: (id: number) => `${SALES_PREFIX}/${id}`,
  cancel: (id: number) => `${SALES_PREFIX}/${id}/anulacion`,
  pending: `${SALES_PREFIX}/pendientes`,
  links: `${SALES_PREFIX}/enlaces`,
  linkItems: `${SALES_PREFIX}/enlaces/articulos`,
  link: (unitKey: string) => `${SALES_PREFIX}/enlaces/${encodeURIComponent(unitKey)}`,
  linkHistory: (unitKey: string) => `${SALES_PREFIX}/enlaces/${encodeURIComponent(unitKey)}/historial`,
});

export const SALES_ERROR_CODES = Object.freeze({
  SALE_NOT_FOUND: 'SALE_NOT_FOUND',
  /** El precio de alguna unidad cambió desde el resumen (DT-7): trae `totalCents`, el total vigente. */
  SALE_PRICE_CHANGED: 'SALE_PRICE_CHANGED',
  /** La clave del envío ya se usó con otra venta (DT-14). */
  IDEMPOTENCY_KEY_REUSED: 'IDEMPOTENCY_KEY_REUSED',
  SALE_ALREADY_CANCELLED: 'SALE_ALREADY_CANCELLED',
  SALE_LINK_VERSION_CONFLICT: 'SALE_LINK_VERSION_CONFLICT',
  SALE_UNIT_NOT_FOUND: 'SALE_UNIT_NOT_FOUND',
} as const);

/**
 * Formas de pago (REQ-F-057, DT-T2-1): viven en el catálogo de la caja (`contracts/cash.ts`). Una venta trae
 * cualquier código del catálogo; las respuestas llevan, además, su nombre visible (`name`), y las opciones del
 * punto de venta, las formas activas (PT-8).
 */
/** Código de una forma de pago del catálogo (copia del patrón de core, `PAYMENT_METHOD_CODE`). */
export const SALE_PAYMENT_CODE = /^[a-z0-9](?:[a-z0-9-]{0,14}[a-z0-9])?$/;
export const SALE_STATUSES = Object.freeze(['vigente', 'anulada'] as const);
export const SALE_NO_DISCOUNT_REASONS = Object.freeze(['sin_enlace', 'sin_receta', 'articulo_inactivo'] as const);
export const SALE_NO_DISCOUNT_LABELS: Readonly<Record<(typeof SALE_NO_DISCOUNT_REASONS)[number], string>> = Object.freeze({
  sin_enlace: 'Sin enlace',
  sin_receta: 'Sin receta vigente',
  articulo_inactivo: 'Artículo inactivo',
});
export const SALE_UNIT_KINDS = Object.freeze(['pieza', 'orden', 'unidad', 'variante'] as const);
export const SALE_LINK_ACTIONS = Object.freeze(['crear', 'cambiar', 'quitar'] as const);

/** Importe en pesos con dos decimales (`$1234.50`). */
export const pesos = (cents: number): string => `${cents < 0 ? '-' : ''}$${(Math.abs(cents) / 100).toFixed(2)}`;

const id = z.number().int().positive();
const cents = z.number().int().nonnegative();
const businessDay = z.string().regex(/^\d{4}-\d{2}-\d{2}$/);
const business = z.enum(PUBLIC_BUSINESS_IDS);
const quantityText = z.string().regex(/^\d+\.\d{3}$/);
const signedQuantityText = z.string().regex(/^-?\d+\.\d{3}$/);
const costText = z.string().regex(/^-?\d+\.\d{4}$/);
const page = z.object({ number: id, size: id, total: z.number().int().nonnegative() });
const noDiscountReason = z.enum(SALE_NO_DISCOUNT_REASONS).nullable();
const baseUnit = z.enum(INVENTORY_UNITS).nullable();

export const saleUnitSchema = z.object({
  key: z.string().max(64),
  business,
  productId: id,
  kind: z.enum(SALE_UNIT_KINDS),
  productName: z.string(),
  label: z.string().nullable(),
  priceCents: cents,
  available: z.boolean(),
});
export type SaleUnitDto = z.infer<typeof saleUnitSchema>;

/** Opciones de la caja: unidades del negocio con precio y, si el enlace es a un padre, sus variantes activas. */
export const saleOptionsResponseSchema = z.object({
  business,
  proposedBusiness: business,
  today: businessDay,
  units: z.array(saleUnitSchema.extend({ variants: z.array(z.object({ id, name: z.string() })).nullable() })),
  /** Formas de pago activas, en su orden (REQ-F-057, PT-8). */
  paymentMethods: z.array(z.object({ code: z.string().regex(SALE_PAYMENT_CODE), name: z.string() })),
  /** Caja del local (REQ-F-057, DT-T2-20): abierta o no y, si es de un día anterior, desde cuándo (PC-4). */
  cash: z.object({ open: z.boolean(), staleSince: businessDay.nullable() }),
});
export type SaleOptionsResponse = z.infer<typeof saleOptionsResponseSchema>;

export const saleLineRequestSchema = z.object({ unitKey: z.string().max(64), quantity: z.number().int(), variantItemId: id.optional() });
export interface SaleRequest {
  business: string;
  lines: { unitKey: string; quantity: number; variantItemId?: number }[];
  payments?: { method: string; amountCents: number }[];
  expectedTotalCents?: number;
  /** Captura diferida (solo Administrador y Gerente): `AAAA-MM-DDTHH:MM`. */
  soldAt?: string;
  lateNote?: string;
  /** Propina aparte del total (REQ-F-057, RF-T2-6), en una de las formas pagadas. */
  tip?: { amountCents: number; method: string };
  /** Confirma una propina mayor que el total (PC-6). */
  tipConfirmed?: boolean;
}

const previewLineSchema = z.object({
  index: z.number().int().nonnegative(),
  unitKey: z.string(),
  productName: z.string(),
  unitLabel: z.string().nullable(),
  unitPriceCents: cents,
  quantity: z.number().int().positive(),
  amountCents: cents,
  noDiscountReason,
});
/** Vista previa sin costos (Cajero). */
/** Propinas sugeridas del 10, 15 y 20 % que calcula el servidor (REQ-F-057, PC-5). */
const tipSuggestionsSchema = z.array(z.object({ percent: z.number().int().positive(), amountCents: z.number().int().nonnegative() }));
export const salePreviewCashierResponseSchema = z.object({
  costsVisible: z.literal(false),
  business,
  totalCents: cents,
  noDiscount: z.boolean(),
  lines: z.array(previewLineSchema),
  tipSuggestions: tipSuggestionsSchema,
});
/** Vista previa con el descuento previsto (R-1). */
export const salePreviewResponseSchema = z.object({
  costsVisible: z.literal(true),
  business,
  totalCents: cents,
  noDiscount: z.boolean(),
  tipSuggestions: tipSuggestionsSchema,
  lines: z.array(previewLineSchema.extend({ costValue: costText.nullable(), costIncomplete: z.boolean() })),
  outflows: z.array(z.object({ itemId: id, name: z.string(), baseUnit: z.string().nullable(), quantity: quantityText, unitCost: costText.nullable(), value: costText.nullable(), balanceAfter: signedQuantityText.nullable(), negative: z.boolean() })),
  costTotal: costText,
  costIncomplete: z.boolean(),
  missing: z.array(z.string()),
});
export const salePreviewAnyResponseSchema = z.union([salePreviewResponseSchema, salePreviewCashierResponseSchema]);
export type SalePreviewAnyResponse = z.infer<typeof salePreviewAnyResponseSchema>;

/** Pago de una venta, con el nombre vigente de su forma en el catálogo (REQ-F-057). */
const paymentSchema = z.object({ method: z.string().regex(SALE_PAYMENT_CODE), name: z.string(), amountCents: cents });
/** Propina (REQ-F-057, RF-T2-6) o null si no hubo. */
const tipSchema = z.object({ amountCents: cents, method: z.string().regex(SALE_PAYMENT_CODE), name: z.string() }).nullable();
const cashierLineSchema = z.object({
  line: z.number().int().positive(),
  productId: id,
  unitKey: z.string(),
  productName: z.string(),
  unitLabel: z.string().nullable(),
  unitPriceCents: cents,
  quantity: z.number().int().positive(),
  amountCents: cents,
  noDiscountReason,
});
const fullLineSchema = cashierLineSchema.extend({
  itemId: id.nullable(),
  linkQuantity: quantityText.nullable(),
  variantItemId: id.nullable(),
  recipeVersionId: id.nullable(),
  costValue: costText.nullable(),
  costIncomplete: z.boolean(),
});
const cashierSaleFields = {
  id,
  folio: id,
  business,
  status: z.enum(SALE_STATUSES),
  soldAt: z.string(),
  recordedAt: z.string(),
  businessDate: businessDay,
  totalCents: cents,
  noDiscount: z.boolean(),
  lateNote: z.string().nullable(),
  author: z.string(),
  cancelledAt: z.string().nullable(),
  cancelReason: z.string().nullable(),
  cancelledBy: z.string().nullable(),
  payments: z.array(paymentSchema),
  tip: tipSchema,
  /** Sesión de caja (REQ-F-057, DT-T2-7): `sesion`, `anexo`, `fuera_de_corte` o null (anterior a la caja). */
  cashAssignment: z.enum(SALE_CASH_ASSIGNMENTS).nullable(),
};
export const saleCashierSchema = z.object({ ...cashierSaleFields, lines: z.array(cashierLineSchema) });
export const saleSchema = z.object({
  ...cashierSaleFields,
  costTotal: costText,
  costIncomplete: z.boolean(),
  documentId: id.nullable(),
  cancelDocumentId: id.nullable(),
  lines: z.array(fullLineSchema),
});
export type SaleCashierDto = z.infer<typeof saleCashierSchema>;
export type SaleDto = z.infer<typeof saleSchema>;

export const saleResponseSchema = z.object({ costsVisible: z.literal(true), sale: saleSchema });
export const saleCashierResponseSchema = z.object({ costsVisible: z.literal(false), sale: saleCashierSchema });
export const saleAnyResponseSchema = z.union([saleResponseSchema, saleCashierResponseSchema]);
export type SaleAnyResponse = z.infer<typeof saleAnyResponseSchema>;
export const saleWriteAnyResponseSchema = z.union([saleResponseSchema.extend({ replayed: z.boolean() }), saleCashierResponseSchema.extend({ replayed: z.boolean() })]);
export type SaleWriteAnyResponse = z.infer<typeof saleWriteAnyResponseSchema>;

const summaryFields = {
  id,
  folio: id,
  business,
  status: z.enum(SALE_STATUSES),
  soldAt: z.string(),
  businessDate: businessDay,
  totalCents: cents,
  noDiscount: z.boolean(),
  author: z.string(),
  lineCount: z.number().int().nonnegative(),
  payments: z.array(paymentSchema),
};
/** Ventas de un día, de la más reciente a la más antigua (50 por página). */
export const saleListResponseSchema = z.object({
  costsVisible: z.literal(true),
  /** false: solo se pueden consultar las de hoy (Cajero). */
  anyDate: z.boolean(),
  date: businessDay,
  today: businessDay,
  sales: z.array(z.object({ ...summaryFields, costTotal: costText, costIncomplete: z.boolean() })),
  page,
});
export const saleListCashierResponseSchema = z.object({
  costsVisible: z.literal(false),
  anyDate: z.boolean(),
  date: businessDay,
  today: businessDay,
  sales: z.array(z.object(summaryFields)),
  page,
});
export const saleListAnyResponseSchema = z.union([saleListResponseSchema, saleListCashierResponseSchema]);
export type SaleListAnyResponse = z.infer<typeof saleListAnyResponseSchema>;
export interface SaleListFilter {
  date?: string;
  business?: string;
  status?: string;
  page?: string;
}

export const saleCancelRequestSchema = z.object({ reason: z.string() });
export type SaleCancelRequest = z.infer<typeof saleCancelRequestSchema>;

/** Pendientes (RF-5): líneas de ventas vigentes sin descuento o con costo incompleto, y unidades sin enlace. */
export const salePendingResponseSchema = z.object({
  from: businessDay,
  to: businessDay,
  rows: z.array(
    z.object({
      sale: z.object({ id, folio: id, business, businessDate: businessDay, soldAt: z.string(), author: z.string() }),
      line: z.object({ line: z.number().int().positive(), unitKey: z.string(), productName: z.string(), unitLabel: z.string().nullable(), quantity: z.number().int().positive(), noDiscountReason, costIncomplete: z.boolean() }),
    }),
  ),
  unlinked: z.array(saleUnitSchema),
  page,
});
export type SalePendingResponse = z.infer<typeof salePendingResponseSchema>;

const linkItemSchema = z.object({ id, name: z.string(), kind: z.enum(INVENTORY_ITEM_KINDS), type: z.enum(INVENTORY_ITEM_TYPES), baseUnit, active: z.boolean() });
export const saleLinkSchema = z.object({ unitKey: z.string(), itemId: id, quantity: quantityText, version: id, updatedAt: z.string(), updatedBy: z.string() });
export type SaleLinkDto = z.infer<typeof saleLinkSchema>;

export const saleLinkListResponseSchema = z.object({
  business,
  unlinked: z.number().int().nonnegative(),
  units: z.array(z.object({ unit: saleUnitSchema, link: saleLinkSchema.nullable(), item: linkItemSchema.nullable(), warning: z.string().nullable() })),
});
export type SaleLinkListResponse = z.infer<typeof saleLinkListResponseSchema>;
export const saleLinkItemsResponseSchema = z.object({ items: z.array(linkItemSchema) });
export type SaleLinkItemsResponse = z.infer<typeof saleLinkItemsResponseSchema>;
export const saleLinkWriteResponseSchema = z.object({ link: saleLinkSchema });
export type SaleLinkWriteResponse = z.infer<typeof saleLinkWriteResponseSchema>;
export interface SaleLinkRequest {
  itemId: number | string;
  quantity: string;
  /** Versión vigente; ausente si la unidad no tiene enlace. */
  version?: number;
}

export const saleLinkHistoryResponseSchema = z.object({
  unitKey: z.string(),
  unit: saleUnitSchema.nullable(),
  changes: z.array(
    z.object({
      id,
      unitLabel: z.string(),
      action: z.enum(SALE_LINK_ACTIONS),
      itemBefore: z.string().nullable(),
      quantityBefore: quantityText.nullable(),
      itemAfter: z.string().nullable(),
      quantityAfter: quantityText.nullable(),
      at: z.string(),
      author: z.string(),
    }),
  ),
});
export type SaleLinkHistoryResponse = z.infer<typeof saleLinkHistoryResponseSchema>;
