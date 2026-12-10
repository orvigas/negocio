import { randomUUID } from 'node:crypto';

import { CASH_ERROR_CODES, SALES_ERROR_CODES, SALES_ROLES, SALE_PAYMENT_CODE, isPublicBusinessId, type AdminApiClient, type AdminApiResult, type PublicBusinessId, type SaleRequest } from '@restaurante/contracts';
import { assertSameOrigin, readFormBody, type Logger } from '@restaurante/web';

import type { InventoryConfig } from '../config.ts';
import { clearSessionId } from '../session.ts';
import type { Views } from '../views/index.ts';
import { SALES_PATH, SALE_CHECKOUT_PATH, SALE_NEW_PATH, SALE_REVIEW_PATH, salePath } from '../views/sales.ts';
import {
  LATE_DATE_FIELD,
  LATE_NOTE_FIELD,
  RECEIVED_FIELD,
  TIP_CONFIRM_FIELD,
  TIP_FIELD,
  TIP_FREE,
  TIP_FREE_FIELD,
  TIP_METHOD_FIELD,
  paymentField,
  parsePesos,
  pesosInput,
  quantityField,
  tipFromValues,
  variantQuantityField,
  type PosLine,
} from '../views/sales-pos.ts';
import { createControllerKit, isHttpError, type Ctx, type Session } from './common.ts';

/**
 * Punto de venta (REQ-F-056, PR 3): `/ventas/nueva` en tres pasos sin JavaScript.
 *
 *   GET  /ventas/nueva[?negocio=]  -> paso 1: negocio y productos con su cantidad
 *   POST /ventas/nueva/resumen     -> vista previa en la API; paso 2 (o el paso 1 con los errores por línea)
 *   POST /ventas/nueva/cobro       -> `confirm` registra la venta (303 al detalle con «Venta registrada, folio N»),
 *                                     `change` calcula el cambio, `back` vuelve al paso 1 con lo elegido
 *
 * El navegador solo manda unidades, cantidades y pagos: precio, total y folio los decide la API (DT-7). La
 * clave del envío (DT-3) se genera al mostrar el paso 1 (`GET`) y viaja oculta por los dos pasos: un doble
 * toque, una recarga, el botón atrás (también reenviando el formulario del paso 1 tras confirmar) y
 * «Volver a productos» reenvían la misma, y la API devuelve la venta ya registrada o, si el contenido
 * cambió, avisa de que ya se registró (CA-10, DEF-005). La API la guarda por usuario. Si la API no
 * responde, la página «Reintentar» conserva todo lo escrito. Nunca se registran importes, notas ni cantidades.
 */

type Handler = (ctx: Ctx) => Promise<void>;

export interface SalePosController {
  newPage: Handler;
  review: Handler;
  checkout: Handler;
}

const FORBIDDEN = 'No tienes permiso para registrar ventas.';
const UNIT_KEY = /^p[1-9]\d{0,9}:(?:pieza|orden|unidad|v:.+)$/u;
const QUANTITY_NAME = /^q\.(.{1,64})$/su;
const VARIANT_NAME = /^qv\.([1-9]\d{0,9})\.(.{1,64})$/su;
const LINE_NAME = /^l\.(\d{1,2})\.(u|q|v)$/;
const REQUEST_ID = /^[A-Za-z0-9_-]{16,64}$/;
const MAX_LINES = 60;
const STEP_ONE_LIMIT = 32 * 1024;
const STEP_TWO_LIMIT = 16 * 1024;
const CHECKOUT_FIELDS = new Set(['_csrf', 'action', 'negocio', 'clave', 'total', RECEIVED_FIELD, LATE_DATE_FIELD, LATE_NOTE_FIELD, TIP_FIELD, TIP_FREE_FIELD, TIP_METHOD_FIELD, TIP_CONFIRM_FIELD]);
/** Campo de pago de una forma del catálogo (`pago.<código>`; REQ-F-057, PT-8). La API decide si está activa. */
const PAYMENT_NAME = /^pago\.(.{1,16})$/su;
/** Tope de formas de pago activas (PT-5): más campos de pago son un formulario manipulado. */
const MAX_PAYMENT_FIELDS = 12;
const INVALID_FORM = 'El formulario tiene valores imposibles.';

interface CheckoutState {
  business: PublicBusinessId;
  requestId: string;
  totalCents: number;
  lines: PosLine[];
  fields: Map<string, string>;
}

/** Línea pedida en el paso 1, con el campo de su cantidad (para devolver el error junto a él). */
interface StepOneLine extends PosLine {
  field: string;
}

/** Valor imposible en un formulario propio (manipulado): 400 sin detalles. */
function invalidForm(ctx: Ctx): never {
  return ctx.throw(400, INVALID_FORM, { code: 'INVALID_FORM' });
}

const fieldOfLine = (line: PosLine): string => (line.variantItemId === null ? quantityField(line.unitKey) : variantQuantityField(line.variantItemId, line.unitKey));
const toRequestLines = (lines: readonly PosLine[]): SaleRequest['lines'] => lines.map(({ unitKey, quantity, variantItemId }) => (variantItemId === null ? { unitKey, quantity } : { unitKey, quantity, variantItemId }));

export function createSalePosController({ config, api, views, logger }: { config: InventoryConfig; api: AdminApiClient; views: Views; logger: Logger }): SalePosController {
  const kit = createControllerKit({ config, api, views, logger });
  const { send, seeOther, credentials, fieldErrors, isUnavailable, failureReason } = kit;

  async function salesSession(ctx: Ctx, returnTo: string, onUnavailable?: () => boolean): Promise<Session | null> {
    const auth = await kit.session(ctx, returnTo, onUnavailable);
    if (!auth) return null;
    if (!SALES_ROLES.includes(auth.user.role)) {
      kit.forbidden(ctx, auth, FORBIDDEN);
      return null;
    }
    return auth;
  }

  /** 401 -> acceso; 403 con su texto; 404; el resto -> 503 sin detalles. */
  function apiFailure(ctx: Ctx, result: AdminApiResult<unknown>, auth: Session, returnTo: string): void {
    if (!result.ok && result.kind === 'http') {
      if (result.status === 401) {
        clearSessionId(ctx, config.isProduction);
        return kit.toLogin(ctx, returnTo);
      }
      if (result.status === 403) {
        logger.warn('admin_forbidden', { path: ctx.path, userId: auth.user.id });
        return send(ctx, 403, views.message({ title: 'Sin permiso', notice: { tone: 'error', title: result.error.message }, context: auth, section: 'sales', backHref: SALES_PATH, backLabel: 'Volver a ventas' }));
      }
      if (result.status === 404) return kit.notFound(ctx, { context: auth, section: 'sales', backHref: SALES_PATH, backLabel: 'Volver a ventas' });
    }
    return kit.unavailable(ctx, failureReason(result), auth, undefined, 'sales');
  }

  /** La API no respondió: la misma petición, lista para reintentar (503), con lo escrito. */
  function retry(ctx: Ctx, auth: Session | undefined, action: string, actionValue: string, fields: Map<string, string>, reason: string): void {
    logger.warn('api_unavailable', { path: ctx.path, reason });
    send(ctx, 503, views.saleRetry({ context: auth, action, actionValue, fields: [...fields].filter(([name]) => name !== 'action') }));
  }

  /** Formulario del mismo origen cuyos campos cumplen `allowed`; otro campo, 400. */
  async function readForm(ctx: Ctx, limit: number, allowed: (name: string) => boolean): Promise<Map<string, string>> {
    assertSameOrigin(ctx, logger);
    const fields = await readFormBody(ctx, { limit });
    if ([...fields.keys()].some((name) => !allowed(name))) ctx.throw(400, 'El formulario tiene campos desconocidos.', { code: 'INVALID_FORM' });
    return fields;
  }

  const stepOneAllowed = (name: string): boolean => {
    if (name === '_csrf' || name === 'action' || name === 'negocio' || name === 'clave') return true;
    const key = VARIANT_NAME.exec(name)?.[2] ?? QUANTITY_NAME.exec(name)?.[1];
    return key !== undefined && UNIT_KEY.test(key);
  };
  const paymentCodeOf = (name: string): string | null => {
    const code = PAYMENT_NAME.exec(name)?.[1];
    return code !== undefined && SALE_PAYMENT_CODE.test(code) ? code : null;
  };
  const checkoutAllowed = (name: string): boolean => CHECKOUT_FIELDS.has(name) || LINE_NAME.test(name) || paymentCodeOf(name) !== null;

  /** Cantidades del paso 1 en el orden del formulario; errores por campo si no son enteros de 0 a 99. */
  function readStepOne(fields: Map<string, string>): { lines: StepOneLine[]; errors: Record<string, string> } {
    const lines: StepOneLine[] = [];
    const errors: Record<string, string> = {};
    for (const [name, raw] of fields) {
      const variant = VARIANT_NAME.exec(name);
      const plain = variant ? null : QUANTITY_NAME.exec(name);
      if (!variant && !plain) continue;
      const text = raw.trim();
      if (text === '') continue;
      if (!/^\d{1,2}$/.test(text)) {
        errors[name] = 'Escribe un número entero de 0 a 99.';
        continue;
      }
      const quantity = Number(text);
      if (quantity === 0) continue;
      lines.push(variant ? { field: name, unitKey: variant[2] ?? '', quantity, variantItemId: Number(variant[1]) } : { field: name, unitKey: plain?.[1] ?? '', quantity, variantItemId: null });
    }
    return { lines, errors };
  }

  /** Estado oculto del paso 2; un valor imposible (manipulado) es 400. */
  function readCheckout(ctx: Ctx, fields: Map<string, string>): CheckoutState {
    const business = fields.get('negocio') ?? '';
    const requestId = fields.get('clave') ?? '';
    const total = fields.get('total') ?? '';
    if (!isPublicBusinessId(business) || !REQUEST_ID.test(requestId) || !/^\d{1,10}$/.test(total)) invalidForm(ctx);
    const lines: PosLine[] = [];
    for (let index = 0; fields.has(`l.${index}.u`); index += 1) {
      const unitKey = fields.get(`l.${index}.u`) ?? '';
      const quantity = fields.get(`l.${index}.q`) ?? '';
      const variant = fields.get(`l.${index}.v`) ?? '';
      if (index >= MAX_LINES || unitKey.length > 64 || !UNIT_KEY.test(unitKey) || !/^[1-9]\d?$/.test(quantity) || !/^(?:|[1-9]\d{0,9})$/.test(variant)) invalidForm(ctx);
      lines.push({ unitKey, quantity: Number(quantity), variantItemId: variant === '' ? null : Number(variant) });
    }
    const lineFields = [...fields.keys()].filter((name) => LINE_NAME.test(name)).length;
    if (lines.length === 0 || lineFields !== lines.length * 3) invalidForm(ctx);
    if ([...fields.keys()].filter((name) => paymentCodeOf(name) !== null).length > MAX_PAYMENT_FIELDS) invalidForm(ctx);
    // Propina (DT-T2-15): «0», un importe sugerido (centavos) o «libre»; la forma, un código del catálogo.
    const tipChoice = fields.get(TIP_FIELD) ?? '0';
    const tipMethod = fields.get(TIP_METHOD_FIELD) ?? '';
    const tipConfirm = fields.get(TIP_CONFIRM_FIELD);
    if ((tipChoice !== TIP_FREE && !/^\d{1,10}$/.test(tipChoice)) || (tipMethod !== '' && !SALE_PAYMENT_CODE.test(tipMethod)) || (tipConfirm !== undefined && tipConfirm !== 'on')) invalidForm(ctx);
    return { business, requestId, totalCents: Number(total), lines, fields };
  }

  /** Errores de una vista previa por línea (`lines.N.campo`) al campo de su cantidad; el resto, generales (''). */
  function lineErrors(errors: Record<string, string>, lines: readonly PosLine[]): Record<string, string> {
    const mapped: Record<string, string> = {};
    const general: string[] = [];
    for (const [key, message] of Object.entries(errors)) {
      const index = /^lines\.(\d+)(?:\.|$)/.exec(key)?.[1];
      const line = index === undefined ? undefined : lines[Number(index)];
      if (line) mapped[fieldOfLine(line)] = message;
      else general.push(message);
    }
    return general.length > 0 ? { ...mapped, '': general.join(' ') } : mapped;
  }

  async function renderStepOne(ctx: Ctx, status: number, auth: Session, business: PublicBusinessId, requestId: string, values: ReadonlyMap<string, string>, errors: Record<string, string> = {}): Promise<void> {
    const options = await api.saleOptions(credentials(auth), business);
    if (!options.ok) return apiFailure(ctx, options, auth, SALE_NEW_PATH);
    send(ctx, status, views.saleNew({ context: auth, options: options.data, requestId, values, errors }));
  }

  /**
   * Paso 2 con los precios vigentes (vista previa) y los nombres de las variantes (opciones). Si el total
   * vigente ya no es el que vio el cajero, se avisa (DT-7). Una línea que dejó de venderse vuelve al paso 1.
   */
  async function renderCheckout(ctx: Ctx, status: number, auth: Session, state: CheckoutState, extra: { errors?: Record<string, string>; changeCents?: number | null; priceChanged?: boolean } = {}): Promise<void> {
    const [preview, options] = await Promise.all([api.previewSale(credentials(auth, state.fields), { business: state.business, lines: toRequestLines(state.lines) }), api.saleOptions(credentials(auth), state.business)]);
    if (!preview.ok) {
      const errors = fieldErrors(preview);
      if (errors) return renderStepOne(ctx, 422, auth, state.business, state.requestId, new Map(state.lines.map((line) => [fieldOfLine(line), String(line.quantity)])), lineErrors(errors, state.lines));
      if (isUnavailable(preview)) return retry(ctx, auth, SALE_CHECKOUT_PATH, String(state.fields.get('action') ?? 'confirm'), state.fields, failureReason(preview));
      return apiFailure(ctx, preview, auth, SALE_NEW_PATH);
    }
    if (!options.ok) return apiFailure(ctx, options, auth, SALE_NEW_PATH);
    const cashOpen = options.data.cash.open;
    const variantNames = new Map(options.data.units.flatMap((unit) => (unit.variants ?? []).map((variant) => [variant.id, variant.name] as const)));
    const priceChanged = extra.priceChanged === true || preview.data.totalCents !== state.totalCents;
    send(
      ctx,
      priceChanged && status === 200 ? 409 : status,
      views.saleCheckout({
        context: auth,
        preview: preview.data,
        variantNames,
        paymentMethods: options.data.paymentMethods,
        lines: state.lines,
        requestId: state.requestId,
        values: Object.fromEntries(state.fields),
        changeCents: extra.changeCents ?? null,
        errors: extra.errors ?? {},
        priceChanged,
        cashOpen,
      }),
    );
  }

  /** Propina del cobro (DT-T2-15): importe en centavos y forma, o un error junto al monto libre. */
  function readTip(fields: Map<string, string>): { tip: SaleRequest['tip']; errors: Record<string, string> } {
    const values = Object.fromEntries(fields);
    const amount = tipFromValues(values);
    if (amount === undefined) return { tip: undefined, errors: { [TIP_FREE_FIELD]: 'Escribe la propina en pesos, por ejemplo 30 o 30.50.' } };
    if (amount === 0) return { tip: undefined, errors: {} };
    return { tip: { amountCents: amount, method: fields.get(TIP_METHOD_FIELD) ?? '' }, errors: {} };
  }

  /** Pagos del formulario (uno por forma del catálogo, en el orden del formulario) y el cambio; errores por campo si un importe no es válido. */
  function readPayments(fields: Map<string, string>): { payments: NonNullable<SaleRequest['payments']>; methods: string[]; changeCents: number | null; received: boolean; errors: Record<string, string> } {
    const errors: Record<string, string> = {};
    const payments: NonNullable<SaleRequest['payments']> = [];
    const methods: string[] = [];
    let cashCents = 0;
    for (const [name, raw] of fields) {
      const method = paymentCodeOf(name);
      if (method === null) continue;
      const amount = parsePesos(raw);
      if (amount === undefined) errors[paymentField(method)] = 'Escribe un importe en pesos, por ejemplo 150 o 150.50.';
      else if (amount !== null) {
        payments.push({ method, amountCents: amount });
        methods.push(paymentField(method));
        if (method === 'efectivo') cashCents = amount;
      }
    }
    const received = parsePesos(fields.get(RECEIVED_FIELD));
    let changeCents: number | null = null;
    if (received === undefined) errors[RECEIVED_FIELD] = 'Escribe un importe en pesos, por ejemplo 500.';
    else if (received !== null && !errors[paymentField('efectivo')]) {
      if (cashCents === 0) errors[RECEIVED_FIELD] = 'Para calcular el cambio, escribe primero el pago en efectivo.';
      else if (received < cashCents) errors[RECEIVED_FIELD] = `El efectivo recibido (${pesosText(received)}) es menor que el pago en efectivo (${pesosText(cashCents)}).`;
      else changeCents = received - cashCents;
    }
    return { payments, methods, changeCents, received: received !== null && received !== undefined, errors };
  }

  /** Errores del alta (422) a los campos del paso 2: pagos por posición, fecha y nota; las líneas, generales. */
  function checkoutErrors(errors: Record<string, string>, methods: readonly string[], freeTip: boolean): Record<string, string> {
    const mapped: Record<string, string> = {};
    for (const [key, message] of Object.entries(errors)) {
      const payment = /^payments\.(\d+)\./.exec(key)?.[1];
      const tipField = key === 'tip.amount' || key === 'tip' ? (freeTip ? TIP_FREE_FIELD : TIP_FIELD) : key === 'tip.method' ? TIP_METHOD_FIELD : key === 'tipConfirmed' ? TIP_CONFIRM_FIELD : undefined;
      const field = payment !== undefined ? methods[Number(payment)] : (tipField ?? (key === 'soldAt' ? LATE_DATE_FIELD : key === 'lateNote' ? LATE_NOTE_FIELD : key === 'payments' ? 'payments' : undefined));
      if (field) mapped[field] = message;
      else mapped[''] = mapped[''] ? `${mapped['']} ${message}` : message;
    }
    return mapped;
  }

  return Object.freeze<SalePosController>({
    async newPage(ctx) {
      const auth = await salesSession(ctx, ctx.querystring === '' ? SALE_NEW_PATH : `${SALE_NEW_PATH}?${ctx.querystring}`);
      if (!auth) return;
      const raw = ctx.query.negocio;
      const business = typeof raw === 'string' && raw !== '' ? raw : undefined;
      if (business !== undefined && !isPublicBusinessId(business)) return kit.notFound(ctx, { context: auth, section: 'sales', backHref: SALES_PATH, backLabel: 'Volver a ventas' });
      const options = await api.saleOptions(credentials(auth), business);
      if (!options.ok) return apiFailure(ctx, options, auth, SALE_NEW_PATH);
      send(ctx, 200, views.saleNew({ context: auth, options: options.data, requestId: randomUUID(), values: new Map() }));
    },

    async review(ctx) {
      const fields = await readForm(ctx, STEP_ONE_LIMIT, stepOneAllowed);
      const business = fields.get('negocio') ?? '';
      const requestId = fields.get('clave') ?? '';
      if (fields.get('action') !== 'review' || !isPublicBusinessId(business) || !REQUEST_ID.test(requestId)) invalidForm(ctx);
      const auth = await salesSession(ctx, SALE_NEW_PATH, () => {
        retry(ctx, undefined, SALE_REVIEW_PATH, 'review', fields, 'session');
        return true;
      });
      if (!auth) return;
      const { lines, errors } = readStepOne(fields);
      if (Object.keys(errors).length > 0) return renderStepOne(ctx, 422, auth, business, requestId, fields, errors);
      if (lines.length === 0) return renderStepOne(ctx, 422, auth, business, requestId, fields, { '': 'Agrega al menos un producto: escribe cuántos se venden.' });
      const preview = await api.previewSale(credentials(auth, fields), { business, lines: toRequestLines(lines) });
      if (!preview.ok) {
        const previewErrors = fieldErrors(preview);
        if (previewErrors) return renderStepOne(ctx, 422, auth, business, requestId, fields, lineErrors(previewErrors, lines));
        if (isUnavailable(preview)) return retry(ctx, auth, SALE_REVIEW_PATH, 'review', fields, failureReason(preview));
        return apiFailure(ctx, preview, auth, SALE_NEW_PATH);
      }
      const state: CheckoutState = { business, requestId, totalCents: preview.data.totalCents, lines, fields: new Map([['_csrf', fields.get('_csrf') ?? ''], [paymentField('efectivo'), pesosInput(preview.data.totalCents)]]) };
      await renderCheckout(ctx, 200, auth, state);
    },

    async checkout(ctx) {
      const fields = await readForm(ctx, STEP_TWO_LIMIT, checkoutAllowed);
      const action = fields.get('action') ?? '';
      if (action !== 'confirm' && action !== 'change' && action !== 'back') invalidForm(ctx);
      const state = readCheckout(ctx, fields);
      const auth = await salesSession(ctx, SALE_NEW_PATH, () => {
        retry(ctx, undefined, SALE_CHECKOUT_PATH, action, fields, 'session');
        return true;
      });
      if (!auth) return;
      if (action === 'back') return renderStepOne(ctx, 200, auth, state.business, state.requestId, new Map(state.lines.map((line) => [fieldOfLine(line), String(line.quantity)])));

      const { payments, methods, changeCents, received, errors: paymentErrors } = readPayments(fields);
      const { tip, errors: tipErrors } = readTip(fields);
      const errors = { ...paymentErrors, ...tipErrors };
      if (Object.keys(errors).length > 0) return renderCheckout(ctx, 422, auth, state, { errors });
      if (action === 'change') return renderCheckout(ctx, 200, auth, state, { changeCents });

      const soldAt = (fields.get(LATE_DATE_FIELD) ?? '').trim();
      const lateNote = (fields.get(LATE_NOTE_FIELD) ?? '').trim();
      const input: SaleRequest = {
        business: state.business,
        lines: toRequestLines(state.lines),
        payments,
        expectedTotalCents: state.totalCents,
        ...(tip ? { tip, ...(fields.get(TIP_CONFIRM_FIELD) === 'on' ? { tipConfirmed: true } : {}) } : {}),
        ...(soldAt !== '' || lateNote !== '' ? { soldAt, lateNote } : {}),
      };
      const result = await api.createSale(credentials(auth, fields), input, state.requestId);
      if (result.ok) {
        const { sale } = result.data;
        const query = new URLSearchParams({ ok: 'created', ...(received && changeCents !== null ? { cambio: String(changeCents) } : {}) });
        return seeOther(ctx, `${salePath(sale.id)}?${query.toString()}`);
      }
      if (isHttpError(result, 409, SALES_ERROR_CODES.SALE_PRICE_CHANGED)) {
        logger.info('sale_price_changed', { path: ctx.path });
        return renderCheckout(ctx, 409, auth, state, { changeCents, priceChanged: true });
      }
      // REQ-F-057 (PT-2 y PC-9): sin caja abierta, o cerrada mientras se cobraba. Nada se registró: el cobro vuelve
      // con lo escrito y el aviso «Abre la caja» (enlace en otra pestaña); «Confirmar venta» lo reintenta.
      if (isHttpError(result, 409, CASH_ERROR_CODES.CASH_SESSION_CLOSED) || isHttpError(result, 409, CASH_ERROR_CODES.CASH_CLOSED_DURING_SALE)) {
        logger.info('sale_cash_closed', { path: ctx.path });
        return renderCheckout(ctx, 409, auth, state, { errors: { '': result.ok || result.kind !== 'http' ? '' : result.error.message }, changeCents });
      }
      if (isHttpError(result, 409, SALES_ERROR_CODES.IDEMPOTENCY_KEY_REUSED)) {
        logger.info('sale_key_reused', { path: ctx.path });
        const message = result.ok || result.kind !== 'http' ? '' : result.error.message;
        return send(
          ctx,
          409,
          views.message({
            title: 'Venta ya registrada',
            notice: { tone: 'error', title: message, paragraphs: ['Esta pantalla ya se usó para registrar una venta. Para cobrar otra, empieza una venta nueva.'], links: [{ href: SALE_NEW_PATH, label: 'Empezar una venta nueva' }] },
            context: auth,
            section: 'sales',
            backHref: SALES_PATH,
            backLabel: 'Ver las ventas de hoy',
          }),
        );
      }
      const apiErrors = fieldErrors(result);
      if (apiErrors) return renderCheckout(ctx, 422, auth, state, { errors: checkoutErrors(apiErrors, methods, fields.get(TIP_FIELD) === TIP_FREE), changeCents });
      if (isUnavailable(result)) return retry(ctx, auth, SALE_CHECKOUT_PATH, 'confirm', fields, failureReason(result));
      return apiFailure(ctx, result, auth, SALE_NEW_PATH);
    },
  });
}

const pesosText = (cents: number): string => `$${(cents / 100).toFixed(2)}`;
