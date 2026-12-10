import type { BusinessId } from '../shared/index.ts';

/**
 * Caja del local (REQ-F-057, E2 T2): catálogo de formas de pago, fondo sugerido, sesión con conteo por
 * denominación, movimientos de efectivo, cortes X y Z ciego y su anexo. Importes en centavos enteros (RN-T2-6).
 */

/** Modo de conteo de una forma de pago en el corte (D-T2-5). Solo Efectivo cuenta por denominaciones. */
export const COUNT_MODES = Object.freeze(['denominaciones', 'importe', 'sin_conteo'] as const);
export type CountMode = (typeof COUNT_MODES)[number];
export const isCountMode = (value: unknown): value is CountMode => typeof value === 'string' && (COUNT_MODES as readonly string[]).includes(value);

/** Código de Efectivo: no se desactiva ni cambia de modo (RN-T2-5). */
export const CASH_METHOD = 'efectivo';
/** Código de una forma de pago: inmutable (DT-T2-1). */
export const PAYMENT_METHOD_CODE = /^[a-z0-9](?:[a-z0-9-]{0,14}[a-z0-9])?$/;
export const isPaymentMethodCode = (value: unknown): value is string => typeof value === 'string' && PAYMENT_METHOD_CODE.test(value);
export const PAYMENT_METHOD_NAME_MAX = 40;
/** Tope de formas activas (PT-5): acota también los pagos de una venta (PC-7, DT-T2-3). */
export const PAYMENT_METHOD_MAX_ACTIVE = 12;

export interface PaymentMethodRecord {
  code: string;
  name: string;
  countMode: CountMode;
  active: boolean;
  position: number;
  version: number;
  createdAt: Date;
  updatedAt: Date;
  updatedById: number | null;
  updatedByName: string;
}

/** Catálogo inicial (RF-T2-1): lo siembra la migración y el store lo recrea si falta. */
export const DEFAULT_PAYMENT_METHODS: readonly Pick<PaymentMethodRecord, 'code' | 'name' | 'countMode' | 'position'>[] = Object.freeze([
  { code: 'efectivo', name: 'Efectivo', countMode: 'denominaciones', position: 1 },
  { code: 'tarjeta', name: 'Tarjeta', countMode: 'importe', position: 2 },
  { code: 'transferencia', name: 'Transferencia', countMode: 'sin_conteo', position: 3 },
  { code: 'vales', name: 'Vales', countMode: 'importe', position: 4 },
]);
export const SYSTEM_AUTHOR = 'Sistema';

export const defaultPaymentMethods = (at: Date): PaymentMethodRecord[] =>
  DEFAULT_PAYMENT_METHODS.map((method) => ({ ...method, active: true, version: 1, createdAt: at, updatedAt: at, updatedById: null, updatedByName: SYSTEM_AUTHOR }));

/** Nombre normalizado: único sin distinguir mayúsculas (NFC y minúsculas). */
export const paymentMethodNameKey = (name: string): string => name.normalize('NFC').toLowerCase();

export const PAYMENT_METHOD_CHANGE_ACTIONS = Object.freeze(['crear', 'cambiar'] as const);
export type PaymentMethodChangeAction = (typeof PAYMENT_METHOD_CHANGE_ACTIONS)[number];

export interface PaymentMethodChange {
  id: number;
  methodCode: string;
  action: PaymentMethodChangeAction;
  nameBefore: string | null;
  nameAfter: string;
  modeBefore: CountMode | null;
  modeAfter: CountMode;
  activeBefore: boolean | null;
  activeAfter: boolean;
  at: Date;
  actorId: number | null;
  actorName: string;
}
export type NewPaymentMethodChange = Omit<PaymentMethodChange, 'id'>;

/** Fondo sugerido (RF-T2-2). Sin configurar vale $0 (PT-6). */
export interface CashSetting {
  suggestedFloatCents: number;
  version: number;
  updatedAt: Date | null;
  updatedById: number | null;
  updatedByName: string | null;
}
export const DEFAULT_CASH_SETTING: CashSetting = Object.freeze({ suggestedFloatCents: 0, version: 1, updatedAt: null, updatedById: null, updatedByName: null });

export interface CashSettingChange {
  id: number;
  beforeCents: number;
  afterCents: number;
  at: Date;
  actorId: number | null;
  actorName: string;
}
export type NewCashSettingChange = Omit<CashSettingChange, 'id'>;

/** Denominaciones MXN (PC-1), de mayor a menor, y el renglón «Otras monedas» por importe. */
export const DENOMINATION_KINDS = Object.freeze(['billete', 'moneda', 'otras'] as const);
export type DenominationKind = (typeof DENOMINATION_KINDS)[number];
export const DENOMINATIONS: readonly { kind: Exclude<DenominationKind, 'otras'>; cents: number }[] = Object.freeze([
  { kind: 'billete', cents: 100_000 },
  { kind: 'billete', cents: 50_000 },
  { kind: 'billete', cents: 20_000 },
  { kind: 'billete', cents: 10_000 },
  { kind: 'billete', cents: 5_000 },
  { kind: 'billete', cents: 2_000 },
  { kind: 'moneda', cents: 2_000 },
  { kind: 'moneda', cents: 1_000 },
  { kind: 'moneda', cents: 500 },
  { kind: 'moneda', cents: 200 },
  { kind: 'moneda', cents: 100 },
  { kind: 'moneda', cents: 50 },
]);
/** PC-2: tope de piezas por denominación en un conteo. */
export const CASH_COUNT_MAX_PIECES = 9_999;
/** Tope del renglón «Otras monedas». */
export const CASH_OTHER_COINS_MAX_CENTS = 999_999;
export const CASH_NOTE_MAX = 400;

export interface CashCountLine {
  kind: DenominationKind;
  /** null en «Otras monedas». */
  denominationCents: number | null;
  pieces: number;
  amountCents: number;
}

export const CASH_SESSION_STATUSES = Object.freeze(['abierta', 'cerrada'] as const);
export type CashSessionStatus = (typeof CASH_SESSION_STATUSES)[number];

export interface CashSession {
  id: number;
  status: CashSessionStatus;
  /** `AAAA-MM-DD` de la apertura en BUSINESS_TIMEZONE (PC-3). */
  businessDate: string;
  openedAt: Date;
  openedById: number;
  openedByName: string;
  floatCents: number;
  suggestedFloatCents: number;
  openNote: string | null;
  openCount: CashCountLine[];
  idempotencyKey: string;
  requestHash: string;
  closedAt: Date | null;
  closedById: number | null;
  closedByName: string | null;
}
export type NewCashSession = Omit<CashSession, 'id'>;

/** Movimientos de efectivo (PC-10). */
export const CASH_MOVEMENT_TYPES = Object.freeze(['entrada', 'retiro', 'pago_propinas'] as const);
export type CashMovementType = (typeof CASH_MOVEMENT_TYPES)[number];
export const CASH_MOVEMENT_LABELS: Readonly<Record<CashMovementType, string>> = Object.freeze({ entrada: 'Entrada', retiro: 'Retiro', pago_propinas: 'Pago de propinas' });
export const isCashMovementType = (value: unknown): value is CashMovementType => typeof value === 'string' && (CASH_MOVEMENT_TYPES as readonly string[]).includes(value);

export interface CashMovement {
  id: number;
  sessionId: number;
  type: CashMovementType;
  amountCents: number;
  reason: string;
  at: Date;
  actorId: number;
  actorName: string;
  idempotencyKey: string;
  requestHash: string;
}
export type NewCashMovement = Omit<CashMovement, 'id'>;

/** Asignación de una venta a la caja (DT-T2-7). null: anterior a la caja (PT-1). */
export const CASH_ASSIGNMENTS = Object.freeze(['sesion', 'anexo', 'fuera_de_corte'] as const);
export type CashAssignment = (typeof CASH_ASSIGNMENTS)[number];

/** Línea del corte por forma de pago (RF-T2-8 y RF-T2-9). */
export interface CashCutLine {
  methodCode: string;
  methodName: string;
  countMode: CountMode;
  position: number;
  /** Pagos menos la propina asignada a la forma. */
  salesCents: number;
  tipsCents: number;
  expectedCents: number;
  /** null en «sin conteo» (y en el X). */
  countedCents: number | null;
  /** contado − esperado: positivo es sobrante y negativo, faltante. */
  differenceCents: number | null;
}

/** Desglose del corte por negocio, cajero y forma de pago (D-T2-1). */
export interface CashCutBreakdownRow {
  business: BusinessId;
  actorId: number;
  actorName: string;
  methodCode: string;
  salesCents: number;
  tipsCents: number;
  /** Ventas contadas en esta fila: cada venta una sola vez, en la fila de su primera forma de pago (O-2). */
  saleCount: number;
}

/** Cifras de un corte (las mismas en el X y en el Z). */
export interface CashCutFigures {
  floatCents: number;
  entriesCents: number;
  withdrawalsCents: number;
  tipPayoutsCents: number;
  saleCount: number;
  cancelledCount: number;
  cancelledCents: number;
  lines: CashCutLine[];
  breakdown: CashCutBreakdownRow[];
}

/** Corte Z: copia fija de la sesión al cerrarla (DT-T2-11). */
export interface CashCut extends CashCutFigures {
  sessionId: number;
  closedAt: Date;
  closedById: number;
  closedByName: string;
  idempotencyKey: string;
  requestHash: string;
  count: CashCountLine[];
}

export const CASH_ADJUSTMENT_KINDS = Object.freeze(['anulacion', 'captura_diferida'] as const);
export type CashAdjustmentKind = (typeof CASH_ADJUSTMENT_KINDS)[number];

/** Registro del anexo «Ajustes posteriores al corte» (D-T2-9). */
export interface CashAdjustment {
  id: number;
  sessionId: number;
  saleId: number;
  kind: CashAdjustmentKind;
  at: Date;
  actorId: number;
  actorName: string;
}
export type NewCashAdjustment = Omit<CashAdjustment, 'id'>;
