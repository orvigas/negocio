import type { BusinessId } from '../shared/index.ts';

/**
 * Ventas (REQ-F-056, E2 T1): tipos guardados, listas cerradas y límites. Importes en centavos (enteros),
 * cantidades del inventario con escala 3 y costos con escala 4, todo en `bigint` (RN-8, PV-13).
 */

export const SALE_STATUSES = Object.freeze(['vigente', 'anulada'] as const);
export type SaleStatus = (typeof SALE_STATUSES)[number];
export const SALE_STATUS_LABELS: Readonly<Record<SaleStatus, string>> = Object.freeze({ vigente: 'Vigente', anulada: 'Anulada' });

/** Formas de pago (RF-3, P-5). */
export const PAYMENT_METHODS = Object.freeze(['efectivo', 'tarjeta', 'transferencia'] as const);
export type PaymentMethod = (typeof PAYMENT_METHODS)[number];
export const PAYMENT_METHOD_LABELS: Readonly<Record<PaymentMethod, string>> = Object.freeze({ efectivo: 'Efectivo', tarjeta: 'Tarjeta', transferencia: 'Transferencia' });
export const isPaymentMethod = (value: unknown): value is PaymentMethod => typeof value === 'string' && (PAYMENT_METHODS as readonly string[]).includes(value);

/** Motivo de una línea «Sin descuento» (RF-5, DT-6). */
export const NO_DISCOUNT_REASONS = Object.freeze(['sin_enlace', 'sin_receta', 'articulo_inactivo'] as const);
export type NoDiscountReason = (typeof NO_DISCOUNT_REASONS)[number];
export const NO_DISCOUNT_REASON_LABELS: Readonly<Record<NoDiscountReason, string>> = Object.freeze({
  sin_enlace: 'Sin enlace',
  sin_receta: 'Sin receta vigente',
  articulo_inactivo: 'Artículo inactivo',
});

/** Acciones del historial de enlaces (RF-1). */
export const SALE_LINK_ACTIONS = Object.freeze(['crear', 'cambiar', 'quitar'] as const);
export type SaleLinkAction = (typeof SALE_LINK_ACTIONS)[number];

/** Límites (DT-12 y DT-13). */
export const SALE_MAX_LINES = 30;
export const SALE_LINE_MAX_QUANTITY = 99;
export const SALE_MAX_PAYMENTS = PAYMENT_METHODS.length;
export const SALE_NOTE_MAX = 400;
/** Mayor total de una venta en centavos (cabe en INT con margen). */
export const SALE_MAX_TOTAL_CENTS = 100_000_000;

/** Clase de la unidad de venta (DT-8). */
export type SaleUnitKind = 'pieza' | 'orden' | 'unidad' | 'variante';

/** Unidad de venta del menú (RF-1): lo que el cajero agrega a una venta, con su precio vigente. */
export interface SaleUnit {
  key: string;
  business: BusinessId;
  productId: number;
  kind: SaleUnitKind;
  productName: string;
  /** «Pieza», «Orden de 3» o la etiqueta de la variante; null en una unidad simple. */
  label: string | null;
  priceCents: number;
  /** false: «no disponible» en la web; se vende igual, con marca (DA-5). */
  available: boolean;
}

/** Enlace vigente de una unidad de venta (RF-1). Cantidad con escala 3, en la unidad base del artículo. */
export interface SaleLink {
  unitKey: string;
  business: BusinessId;
  productId: number;
  itemId: number;
  quantity: bigint;
  version: number;
  updatedAt: Date;
  updatedById: number | null;
  updatedByName: string;
}

export interface SaleLinkChange {
  id: number;
  unitKey: string;
  business: BusinessId;
  productId: number;
  unitLabel: string;
  action: SaleLinkAction;
  itemIdBefore: number | null;
  itemNameBefore: string | null;
  quantityBefore: bigint | null;
  itemIdAfter: number | null;
  itemNameAfter: string | null;
  quantityAfter: bigint | null;
  at: Date;
  actorId: number | null;
  actorName: string;
}
export type NewSaleLinkChange = Omit<SaleLinkChange, 'id'>;

/** Línea guardada (RF-2): instantánea del producto y del precio (RN-1) y lo que descontó (RF-4). */
export interface SaleLine {
  line: number;
  productId: number;
  unitKey: string;
  productName: string;
  unitLabel: string | null;
  unitPriceCents: number;
  quantity: number;
  amountCents: number;
  /** Enlace aplicado (null: sin enlace). */
  itemId: number | null;
  linkQuantity: bigint | null;
  variantItemId: number | null;
  recipeVersionId: number | null;
  /** Costo de lo vendido de la línea (escala 4); null si no descontó nada. */
  costValue: bigint | null;
  costIncomplete: boolean;
  noDiscountReason: NoDiscountReason | null;
}

export interface SalePayment {
  method: PaymentMethod;
  amountCents: number;
}

export interface Sale {
  id: number;
  folio: number;
  business: BusinessId;
  status: SaleStatus;
  soldAt: Date;
  recordedAt: Date;
  /** `AAAA-MM-DD` en BUSINESS_TIMEZONE (RN-7). */
  businessDate: string;
  totalCents: number;
  /** Costo de lo vendido (escala 4): suma de las líneas (DT-5). */
  costTotal: bigint;
  costIncomplete: boolean;
  noDiscount: boolean;
  lateNote: string | null;
  documentId: number | null;
  idempotencyKey: string;
  requestHash: string;
  actorId: number;
  actorName: string;
  cancelledAt: Date | null;
  cancelReason: string | null;
  cancelledById: number | null;
  cancelledByName: string | null;
  cancelDocumentId: number | null;
  lines: SaleLine[];
  payments: SalePayment[];
}

export type NewSale = Omit<Sale, 'id'>;

/** Anulación (RF-8): lo único que cambia de una venta guardada. */
export interface SaleCancellation {
  cancelledAt: Date;
  cancelReason: string;
  cancelledById: number;
  cancelledByName: string;
  cancelDocumentId: number | null;
}
