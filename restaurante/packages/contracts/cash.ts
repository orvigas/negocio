import { z } from 'zod';

import { ADMIN_API_PREFIX } from './admin.ts';
import { PUBLIC_BUSINESS_IDS } from './products.ts';

/**
 * Contrato de la caja (REQ-F-057, E2 T2) en `/api/v1/admin/caja` (DT-T2-20). Permisos (la API es la autoridad):
 * Administrador y Gerente, todo; Cajero, solo operar (`operate`): estado, apertura, movimientos de la sesión
 * abierta, corte Z ciego y el resultado de su propio Z; Editor y Cocina, nada (403 `FORBIDDEN_ROLE`). Las
 * escrituras llevan el token CSRF (`X-CSRF-Token`); la apertura, los movimientos y el Z, además, la clave
 * `Idempotency-Key` del envío (obligatoria).
 *
 *   GET  /                                   -> estado de la caja (operate; con manage, también el fondo contado)
 *   POST /aperturas                          -> abre con el conteo: 201 nueva o 200 reenvío (operate)
 *   GET  /movimientos                        -> movimientos de la sesión abierta, sin totales (operate)
 *   POST /movimientos                        -> registra un movimiento: 201 o 200 reenvío (operate)
 *   GET  /corte-x                            -> corte X de la sesión abierta (manage)
 *   POST /cortes                             -> corte Z ciego: el resultado, contado y diferencia (operate)
 *   GET  /cortes?pagina=                     -> historial de Z (manage)
 *   GET  /cortes/:id                         -> detalle (manage) o el resultado del propio Z de hoy (operate)
 *   GET  /fuera-de-corte?pagina=             -> ventas «Fuera de corte» (manage)
 *   GET  /formas-de-pago                     -> catálogo (manage)
 *   POST /formas-de-pago                     -> alta (manage)
 *   PATCH /formas-de-pago/:code              -> nombre, modo o estado, con versión (manage)
 *   GET  /formas-de-pago/:code/historial     -> historial (manage)
 *   GET  /fondo | PUT /fondo                 -> fondo sugerido con su historial (manage)
 *
 * Privacidad del corte ciego (DT-T2-17, RN-T2-7): las respuestas de `operate` usan esquemas propios, sin el fondo
 * contado, lo esperado ni los totales de ventas o movimientos. Como la API responde con lo que valida el esquema,
 * un campo de más no sale nunca. Importes en centavos (enteros) y fechas en la zona del negocio.
 */

const CASH_PREFIX = `${ADMIN_API_PREFIX}/caja`;

export const cashPaths = Object.freeze({
  state: CASH_PREFIX,
  openings: `${CASH_PREFIX}/aperturas`,
  movements: `${CASH_PREFIX}/movimientos`,
  cutX: `${CASH_PREFIX}/corte-x`,
  cuts: `${CASH_PREFIX}/cortes`,
  cut: (sessionId: number) => `${CASH_PREFIX}/cortes/${sessionId}`,
  outOfCut: `${CASH_PREFIX}/fuera-de-corte`,
  methods: `${CASH_PREFIX}/formas-de-pago`,
  method: (code: string) => `${CASH_PREFIX}/formas-de-pago/${encodeURIComponent(code)}`,
  methodHistory: (code: string) => `${CASH_PREFIX}/formas-de-pago/${encodeURIComponent(code)}/historial`,
  float: `${CASH_PREFIX}/fondo`,
});

export const CASH_ERROR_CODES = Object.freeze({
  /** Ya hay una caja abierta (RN-T2-1). */
  CASH_SESSION_OPEN: 'CASH_SESSION_OPEN',
  /** No hay una caja abierta (D-T2-2). */
  CASH_SESSION_CLOSED: 'CASH_SESSION_CLOSED',
  /** Un Z cerró la caja mientras se confirmaba la venta (PC-9): no se escribió nada. */
  CASH_CLOSED_DURING_SALE: 'CASH_CLOSED_DURING_SALE',
  /** La caja ya tiene su Z: no se recuenta (CA-T2-8). */
  CASH_ALREADY_CUT: 'CASH_ALREADY_CUT',
  /** El Z es de otra caja que la abierta. */
  CASH_SESSION_MISMATCH: 'CASH_SESSION_MISMATCH',
  /** La misma clave del envío llegó con otros datos. */
  IDEMPOTENCY_KEY_REUSED: 'IDEMPOTENCY_KEY_REUSED',
  CASH_CUT_NOT_FOUND: 'CASH_CUT_NOT_FOUND',
  PAYMENT_METHOD_NOT_FOUND: 'PAYMENT_METHOD_NOT_FOUND',
  /** Efectivo no se desactiva ni cambia de modo (RN-T2-5). */
  PAYMENT_METHOD_PROTECTED: 'PAYMENT_METHOD_PROTECTED',
  /** Otro usuario cambió la forma de pago o el fondo: trae la versión vigente. */
  CASH_VERSION_CONFLICT: 'CASH_VERSION_CONFLICT',
} as const);

/** Copia de `COUNT_MODES` de core (D-T2-5). Solo Efectivo cuenta por denominaciones. */
export const CASH_COUNT_MODES = Object.freeze(['denominaciones', 'importe', 'sin_conteo'] as const);
export type CashCountMode = (typeof CASH_COUNT_MODES)[number];
export const CASH_COUNT_MODE_LABELS: Readonly<Record<CashCountMode, string>> = Object.freeze({ denominaciones: 'Por denominaciones', importe: 'Por importe', sin_conteo: 'Sin conteo' });
export const CASH_MOVEMENT_KINDS = Object.freeze(['entrada', 'retiro', 'pago_propinas'] as const);
export type CashMovementTypeDto = (typeof CASH_MOVEMENT_KINDS)[number];
export const CASH_MOVEMENT_TYPE_LABELS: Readonly<Record<CashMovementTypeDto, string>> = Object.freeze({ entrada: 'Entrada', retiro: 'Retiro', pago_propinas: 'Pago de propinas' });
export const SALE_CASH_ASSIGNMENTS = Object.freeze(['sesion', 'anexo', 'fuera_de_corte'] as const);
export const CASH_ANNEX_KINDS = Object.freeze(['anulacion', 'captura_diferida'] as const);
export const CASH_ANNEX_LABELS: Readonly<Record<(typeof CASH_ANNEX_KINDS)[number], string>> = Object.freeze({ anulacion: 'Anulación', captura_diferida: 'Captura diferida' });
export const CASH_DENOMINATION_KINDS = Object.freeze(['billete', 'moneda', 'otras'] as const);
/** Tope de formas de pago activas (PT-5; copia de `PAYMENT_METHOD_MAX_ACTIVE` de core). */
export const CASH_METHOD_MAX_ACTIVE = 12;
export const CASH_METHOD_NAME_MAX = 40;
/** Código de Efectivo (RN-T2-5). */
export const CASH_METHOD_CASH = 'efectivo';

const id = z.number().int().positive();
const cents = z.number().int().nonnegative();
const signedCents = z.number().int();
const businessDay = z.string().regex(/^\d{4}-\d{2}-\d{2}$/);
const business = z.enum(PUBLIC_BUSINESS_IDS);
const methodCode = z.string().regex(/^[a-z0-9](?:[a-z0-9-]{0,14}[a-z0-9])?$/);
const countMode = z.enum(CASH_COUNT_MODES);
const page = z.object({ number: id, size: id, total: z.number().int().nonnegative() });

/** Denominación del conteo: la clave del campo (`billete-50000`) y su valor. */
export const cashDenominationSchema = z.object({ key: z.string(), kind: z.enum(CASH_DENOMINATION_KINDS), cents });
const countLineSchema = z.object({ kind: z.enum(CASH_DENOMINATION_KINDS), denominationCents: cents.nullable(), pieces: z.number().int().nonnegative(), amountCents: cents });

/** Forma de pago del catálogo (RF-T2-1). */
export const paymentMethodSchema = z.object({ code: methodCode, name: z.string(), countMode, active: z.boolean(), position: id, version: id, updatedAt: z.string(), updatedBy: z.string() });
export type PaymentMethodDto = z.infer<typeof paymentMethodSchema>;
export const paymentMethodListResponseSchema = z.object({ methods: z.array(paymentMethodSchema), maxActive: id });
export type PaymentMethodListResponse = z.infer<typeof paymentMethodListResponseSchema>;
export const paymentMethodWriteResponseSchema = z.object({ method: paymentMethodSchema });
export type PaymentMethodWriteResponse = z.infer<typeof paymentMethodWriteResponseSchema>;
export const paymentMethodHistoryResponseSchema = z.object({
  method: paymentMethodSchema,
  changes: z.array(
    z.object({
      id,
      action: z.enum(['crear', 'cambiar']),
      nameBefore: z.string().nullable(),
      nameAfter: z.string(),
      modeBefore: countMode.nullable(),
      modeAfter: countMode,
      activeBefore: z.boolean().nullable(),
      activeAfter: z.boolean(),
      at: z.string(),
      author: z.string(),
    }),
  ),
});
export type PaymentMethodHistoryResponse = z.infer<typeof paymentMethodHistoryResponseSchema>;
export interface PaymentMethodCreateRequest {
  name: string;
  countMode: string;
}
export interface PaymentMethodUpdateRequest {
  name?: string;
  countMode?: string;
  active?: boolean;
  version: number;
}

/** Fondo sugerido (RF-T2-2) con su historial. */
export const cashFloatResponseSchema = z.object({
  setting: z.object({ suggestedFloatCents: cents, version: id, updatedAt: z.string().nullable(), updatedBy: z.string().nullable() }),
  changes: z.array(z.object({ id, beforeCents: cents, afterCents: cents, at: z.string(), author: z.string() })),
});
export type CashFloatResponse = z.infer<typeof cashFloatResponseSchema>;
export interface CashFloatRequest {
  amountCents: number;
  version: number;
}

/** Sesión tal como la ve quien opera la caja: sin el fondo contado (DT-T2-17). */
const operatorSessionSchema = z.object({ id, status: z.enum(['abierta', 'cerrada']), businessDate: businessDay, openedAt: z.string(), openedBy: z.string() });
/** Sesión completa (manage): con el fondo contado, el sugerido de ese momento, la nota y el conteo. */
const managerSessionSchema = operatorSessionSchema.extend({
  floatCents: cents,
  suggestedFloatCents: cents,
  openNote: z.string().nullable(),
  openCount: z.array(countLineSchema),
  closedAt: z.string().nullable(),
  closedBy: z.string().nullable(),
});
export type CashSessionManagerDto = z.infer<typeof managerSessionSchema>;

const stateFields = {
  today: businessDay,
  /** PC-4: la sesión abierta es de un día del negocio anterior. */
  staleSince: businessDay.nullable(),
  /** PT-3: la apertura no es ciega. */
  suggestedFloatCents: cents,
  denominations: z.array(cashDenominationSchema),
  /** Formas que se cuentan en el Z de la sesión abierta (vacío sin sesión). */
  countMethods: z.array(z.object({ code: methodCode, name: z.string(), countMode })),
};
export const cashStateOperatorSchema = z.object({ view: z.literal('operador'), ...stateFields, session: operatorSessionSchema.nullable() });
export const cashStateManagerSchema = z.object({ view: z.literal('gestion'), ...stateFields, session: managerSessionSchema.nullable() });
export const cashStateResponseSchema = z.union([cashStateManagerSchema, cashStateOperatorSchema]);
export type CashStateResponse = z.infer<typeof cashStateResponseSchema>;

export interface CashCountRequest {
  /** Piezas por clave de denominación (`billete-50000`). */
  pieces: Record<string, number | string>;
  otherCents?: number | string;
}
export interface CashOpenRequest {
  count: CashCountRequest;
  note?: string;
}
export const cashOpenResponseSchema = z.object({ session: operatorSessionSchema, replayed: z.boolean() });
export type CashOpenResponse = z.infer<typeof cashOpenResponseSchema>;

export const cashMovementSchema = z.object({ id, type: z.enum(CASH_MOVEMENT_KINDS), amountCents: id, reason: z.string(), at: z.string(), author: z.string() });
export type CashMovementDto = z.infer<typeof cashMovementSchema>;
/** Movimientos de la sesión abierta, sin totales (PT-7). */
export const cashMovementListResponseSchema = z.object({ movements: z.array(cashMovementSchema) });
export type CashMovementListResponse = z.infer<typeof cashMovementListResponseSchema>;
export interface CashMovementRequest {
  type: string;
  amountCents: number | string;
  reason: string;
}
export const cashMovementWriteResponseSchema = z.object({ movement: cashMovementSchema, replayed: z.boolean() });
export type CashMovementWriteResponse = z.infer<typeof cashMovementWriteResponseSchema>;

/** Línea del corte por forma de pago (X y Z). */
const cutLineSchema = z.object({
  methodCode,
  methodName: z.string(),
  countMode,
  salesCents: signedCents,
  tipsCents: cents,
  expectedCents: signedCents,
  countedCents: signedCents.nullable(),
  differenceCents: signedCents.nullable(),
});
const breakdownSchema = z.object({ business, actorId: id, author: z.string(), methodCode, methodName: z.string(), salesCents: signedCents, tipsCents: cents, saleCount: z.number().int().nonnegative() });
const figuresFields = {
  floatCents: cents,
  entriesCents: cents,
  withdrawalsCents: cents,
  tipPayoutsCents: cents,
  saleCount: z.number().int().nonnegative(),
  cancelledCount: z.number().int().nonnegative(),
  cancelledCents: cents,
  lines: z.array(cutLineSchema),
  breakdown: z.array(breakdownSchema),
};

/** Corte X (RF-T2-8): lectura de la sesión abierta, sin cerrarla. */
export const cashCutXResponseSchema = z.object({ session: managerSessionSchema, figures: z.object(figuresFields), movements: z.array(cashMovementSchema) });
export type CashCutXResponse = z.infer<typeof cashCutXResponseSchema>;

export interface CashCloseRequest {
  sessionId: number;
  cash: CashCountRequest;
  /** Total contado por código de las formas «por importe». */
  amounts?: Record<string, number | string>;
}
/** Resultado del Z para quien lo confirma (RF-T2-9): por forma contada, el contado y la diferencia; nada más. */
export const cashCutResultSchema = z.object({
  sessionId: id,
  businessDate: businessDay,
  closedAt: z.string(),
  closedBy: z.string(),
  lines: z.array(z.object({ methodCode, methodName: z.string(), countMode, countedCents: signedCents, differenceCents: signedCents })),
});
export type CashCutResultDto = z.infer<typeof cashCutResultSchema>;
export const cashCloseResponseSchema = z.object({ result: cashCutResultSchema, replayed: z.boolean() });
export type CashCloseResponse = z.infer<typeof cashCloseResponseSchema>;

const annexSchema = z.object({
  entries: z.array(
    z.object({
      id,
      kind: z.enum(CASH_ANNEX_KINDS),
      at: z.string(),
      author: z.string(),
      sale: z.object({ id, folio: id, business, soldAt: z.string(), status: z.enum(['vigente', 'anulada']), totalCents: cents, tipCents: cents, author: z.string() }),
    }),
  ),
  lines: z.array(z.object({ methodCode, methodName: z.string(), expectedCents: signedCents, deltaCents: signedCents, recalculatedCents: signedCents })),
});
/** Detalle de un Z (RF-T2-10): copia fija, conteo, movimientos, desglose y anexo con el esperado recalculado. */
export const cashCutDetailSchema = z.object({
  session: managerSessionSchema,
  cut: z.object({ ...figuresFields, closedAt: z.string(), closedBy: z.string(), count: z.array(countLineSchema) }),
  movements: z.array(cashMovementSchema),
  annex: annexSchema,
});
export type CashCutDetailDto = z.infer<typeof cashCutDetailSchema>;
export const cashCutResponseSchema = z.union([z.object({ view: z.literal('detalle'), detail: cashCutDetailSchema }), z.object({ view: z.literal('resultado'), result: cashCutResultSchema })]);
export type CashCutResponse = z.infer<typeof cashCutResponseSchema>;

/** Historial de Z, del más reciente al más antiguo (50 por página). */
export const cashCutListResponseSchema = z.object({
  cuts: z.array(
    z.object({
      sessionId: id,
      businessDate: businessDay,
      openedAt: z.string(),
      openedBy: z.string(),
      closedAt: z.string(),
      closedBy: z.string(),
      saleCount: z.number().int().nonnegative(),
      cancelledCount: z.number().int().nonnegative(),
      differences: z.array(z.object({ methodName: z.string(), differenceCents: signedCents })),
    }),
  ),
  page,
});
export type CashCutListResponse = z.infer<typeof cashCutListResponseSchema>;

/** Ventas «Fuera de corte» (PC-8): capturas diferidas que no caen en ninguna sesión. */
export const cashOutOfCutResponseSchema = z.object({
  sales: z.array(z.object({ id, folio: id, business, status: z.enum(['vigente', 'anulada']), soldAt: z.string(), businessDate: businessDay, totalCents: cents, tipCents: cents, author: z.string() })),
  page,
});
export type CashOutOfCutResponse = z.infer<typeof cashOutOfCutResponseSchema>;
