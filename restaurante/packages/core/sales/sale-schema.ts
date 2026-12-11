import type { BusinessId } from '../shared/index.ts';
import type { CashAssignment } from './cash-schema.ts';

/**
 * Ventas (REQ-F-056, E2 T1): tipos guardados, listas cerradas y límites. Importes en centavos (enteros),
 * cantidades del inventario con escala 3 y costos con escala 4, todo en `bigint` (RN-8, PV-13).
 */

export const SALE_STATUSES = Object.freeze(['vigente', 'anulada'] as const);
export type SaleStatus = (typeof SALE_STATUSES)[number];
export const SALE_STATUS_LABELS: Readonly<Record<SaleStatus, string>> = Object.freeze({ vigente: 'Vigente', anulada: 'Anulada' });

/**
 * Forma de pago: el código de una forma del catálogo `payment_method` (REQ-F-057, DT-T2-1 y DT-T2-2). La lista
 * ya no es cerrada: la valida la venta contra las formas activas (cash-schema.ts).
 */
export type PaymentMethod = string;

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

/** Límites (DT-12 y DT-13; los pagos, DT-T2-3 de REQ-F-057: `PAYMENT_METHOD_MAX_ACTIVE`). */
export const SALE_MAX_LINES = 30;
export const SALE_LINE_MAX_QUANTITY = 99;
export const SALE_NOTE_MAX = 400;
/** Mayor total de una venta en centavos (cabe en INT con margen). */
export const SALE_MAX_TOTAL_CENTS = 100_000_000;

/** Propinas sugeridas (REQ-F-057, PC-5 y DT-T2-15): porcentajes que ofrece el cobro. */
export const TIP_SUGGESTION_PERCENTS = Object.freeze([10, 15, 20] as const);
/**
 * Propinas sugeridas sobre el total de la venta, en centavos enteros y redondeadas al centavo con la mitad hacia
 * arriba (PC-5): `floor((total × p + 50) / 100)`.
 */
export const suggestedTips = (totalCents: number): { percent: number; amountCents: number }[] =>
  TIP_SUGGESTION_PERCENTS.map((percent) => ({ percent, amountCents: Math.floor((totalCents * percent + 50) / 100) }));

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
  /** Suman `totalCents + tipCents` (RF-T2-6). */
  payments: SalePayment[];
  /** Propina (REQ-F-057, RF-T2-6): aparte del total, del costo y del inventario (RN-T2-3). */
  tipCents: number;
  /** Forma de pago de la propina; null sin propina. */
  tipMethod: PaymentMethod | null;
  /** Sesión de caja (DT-T2-7); null en `fuera_de_corte` y en las ventas anteriores a la caja. */
  cashSessionId: number | null;
  /** null: anterior a la caja (PT-1). */
  cashAssignment: CashAssignment | null;
  /** Cuenta del cobro (REQ-F-058, PT-58-7); null en la venta directa y en las anteriores a las mesas. */
  tab: SaleTabRef | null;
}

/** Cuenta, comensal y mesas (en el momento del cobro) de la venta de un comensal (REQ-F-058, RN-58-3). */
export interface SaleTabRef {
  tabId: number;
  dinerId: number;
  tableIds: number[];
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
