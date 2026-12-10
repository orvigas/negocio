import { CASH_ERROR_CODES, CASH_MANAGER_ROLES, CASH_METHOD_CASH, SALE_PAYMENT_CODE, type AdminApiClient, type AdminApiResult, type PaymentMethodDto } from '@restaurante/contracts';
import type { Logger, SafeHtml } from '@restaurante/web';

import type { InventoryConfig } from '../config.ts';
import { clearSessionId } from '../session.ts';
import { CASH_CUTS_PATH, CASH_FLOAT_PATH, CASH_METHODS_PATH, CASH_OUT_OF_CUT_PATH, CASH_X_PATH, cashMethodEditPath, type PaymentMethodFormValues } from '../views/cash.ts';
import type { HeaderSection, Views } from '../views/index.ts';
import { parsePesos, pesosInput } from '../views/sales-pos.ts';
import { createControllerKit, isHttpError, type Ctx, type Session } from './common.ts';
import { queryText } from './inventory-common.ts';

/**
 * Gestión de la caja (REQ-F-057, PR 2; solo Administrador y Gerente): corte X, historial y detalle de los Z,
 * «Fuera de corte», catálogo de formas de pago y fondo sugerido. Formularios POST con redirección 303, sin
 * JavaScript. La API es la autoridad (403 a cualquier otro rol); aquí solo se evita pintar lo que no se puede usar.
 * Nunca se registran importes, nombres ni notas: solo códigos y versiones.
 */

type Handler = (ctx: Ctx) => Promise<void>;

export interface CashController {
  cutX: Handler;
  cuts: Handler;
  cut: Handler;
  outOfCut: Handler;
  methods: Handler;
  createMethod: Handler;
  methodPage: Handler;
  updateMethod: Handler;
  methodHistory: Handler;
  float: Handler;
  saveFloat: Handler;
}

const FORBIDDEN = 'No tienes permiso para la gestión de la caja.';
const CREATE_FIELDS = ['_csrf', 'action', 'name', 'countMode'] as const;
const UPDATE_FIELDS = ['_csrf', 'action', 'name', 'countMode', 'active', 'version'] as const;
const FLOAT_FIELDS = ['_csrf', 'action', 'version', 'amountCents'] as const;
const FORM_LIMIT = 4 * 1024;
const VERSION = /^[1-9]\d{0,9}$/u;
const PAGE = /^[1-9]\d{0,5}$/u;

const OK_NOTICES: Readonly<Record<string, string>> = Object.freeze({ created: 'Forma de pago agregada.', saved: 'Cambios guardados.', float: 'Fondo sugerido guardado.' });

export function createCashController({ config, api, views, logger }: { config: InventoryConfig; api: AdminApiClient; views: Views; logger: Logger }): CashController {
  const kit = createControllerKit({ config, api, views, logger });
  const { send, seeOther, credentials, fieldErrors, idOf, readClosedForm, isUnavailable, failureReason } = kit;
  const invalidForm = (ctx: Ctx): never => ctx.throw(400, 'El formulario tiene valores imposibles.', { code: 'INVALID_FORM' });

  const backTo = (ctx: Ctx, returnTo: string): string => (ctx.method === 'GET' ? (ctx.querystring === '' ? ctx.path : `${ctx.path}?${ctx.querystring}`) : returnTo);
  const notFound = (ctx: Ctx, auth: Session, section: HeaderSection, backHref: string) => kit.notFound(ctx, { context: auth, section, backHref, backLabel: 'Volver a la caja' });

  async function managerSession(ctx: Ctx, returnTo: string): Promise<Session | null> {
    const auth = await kit.session(ctx, backTo(ctx, returnTo));
    if (!auth) return null;
    if (!CASH_MANAGER_ROLES.includes(auth.user.role)) {
      kit.forbidden(ctx, auth, FORBIDDEN);
      return null;
    }
    return auth;
  }

  /** Respuestas de la API que no son de dominio: 401 -> acceso, 403 con su texto, 404 y el resto -> 503. */
  function apiFailure(ctx: Ctx, result: AdminApiResult<unknown>, auth: Session, returnTo: string, section: HeaderSection): void {
    if (!result.ok && result.kind === 'http') {
      if (result.status === 401) {
        clearSessionId(ctx, config.isProduction);
        return kit.toLogin(ctx, backTo(ctx, returnTo));
      }
      if (result.status === 403) {
        logger.warn('admin_forbidden', { path: ctx.path, userId: auth.user.id });
        return send(ctx, 403, views.message({ title: 'Sin permiso', notice: { tone: 'error', title: result.error.message }, context: auth, section, backHref: CASH_X_PATH, backLabel: 'Volver a la caja' }));
      }
      if (result.status === 404) return notFound(ctx, auth, section, returnTo);
    }
    if (isUnavailable(result)) logger.warn('api_unavailable', { path: ctx.path, reason: failureReason(result) });
    return kit.unavailable(ctx, failureReason(result), auth, undefined, section);
  }

  const okNotice = (ctx: Ctx): SafeHtml[] => {
    const text = OK_NOTICES[queryText(ctx.query.ok)];
    return text ? [views.notice({ tone: 'success', title: text })] : [];
  };
  const pageOf = (ctx: Ctx): string | undefined => {
    const page = queryText(ctx.query.pagina);
    return PAGE.test(page) ? page : undefined;
  };
  const codeOf = (ctx: Ctx): string | null => {
    const code = ctx.params.code;
    return typeof code === 'string' && SALE_PAYMENT_CODE.test(code) ? code : null;
  };
  const methodValues = (method: PaymentMethodDto): PaymentMethodFormValues => ({ name: method.name, countMode: method.countMode, active: method.active ? '1' : '0' });
  const conflict = (title: string) => views.notice({ tone: 'warning', urgent: true, title, paragraphs: ['Se muestran los datos vigentes. Revisa y vuelve a guardar si sigue haciendo falta.'] });

  async function renderMethods(ctx: Ctx, status: number, auth: Session, values: { name: string; countMode: string }, errors: Record<string, string> = {}, notices: SafeHtml[] = []): Promise<void> {
    const list = await api.listPaymentMethods(credentials(auth));
    if (!list.ok) return apiFailure(ctx, list, auth, CASH_METHODS_PATH, 'cash-methods');
    send(ctx, status, views.paymentMethods({ context: auth, data: list.data, values, errors, notices }));
  }

  /** Forma vigente del catálogo (la API no tiene un GET por código: se busca en la lista). */
  async function findMethod(ctx: Ctx, auth: Session, code: string): Promise<PaymentMethodDto | null | undefined> {
    const list = await api.listPaymentMethods(credentials(auth));
    if (!list.ok) {
      apiFailure(ctx, list, auth, CASH_METHODS_PATH, 'cash-methods');
      return undefined;
    }
    return list.data.methods.find((method) => method.code === code) ?? null;
  }

  async function renderFloat(ctx: Ctx, status: number, auth: Session, value: string | null, errors: Record<string, string> = {}, notices: SafeHtml[] = []): Promise<void> {
    const result = await api.cashFloat(credentials(auth));
    if (!result.ok) return apiFailure(ctx, result, auth, CASH_FLOAT_PATH, 'cash-float');
    send(ctx, status, views.cashFloat({ context: auth, data: result.data, value: value ?? pesosInput(result.data.setting.suggestedFloatCents), errors, notices }));
  }

  const controller: CashController = {
    async cutX(ctx) {
      const auth = await managerSession(ctx, CASH_X_PATH);
      if (!auth) return;
      const result = await api.cashCutX(credentials(auth));
      if (result.ok) {
        const state = await api.cashState(credentials(auth));
        const staleSince = state.ok ? state.data.staleSince : null;
        return send(ctx, 200, views.cashCutX({ context: auth, data: result.data, staleSince }));
      }
      // Sin caja abierta, el corte X no tiene qué leer (RF-T2-8).
      if (isHttpError(result, 409, CASH_ERROR_CODES.CASH_SESSION_CLOSED)) return send(ctx, 200, views.cashCutX({ context: auth, data: null, staleSince: null }));
      return apiFailure(ctx, result, auth, CASH_X_PATH, 'cash');
    },

    async cuts(ctx) {
      const auth = await managerSession(ctx, CASH_CUTS_PATH);
      if (!auth) return;
      const result = await api.listCashCuts(credentials(auth), pageOf(ctx));
      if (!result.ok) return apiFailure(ctx, result, auth, CASH_CUTS_PATH, 'cash-cuts');
      send(ctx, 200, views.cashCuts({ context: auth, data: result.data }));
    },

    async cut(ctx) {
      const auth = await managerSession(ctx, CASH_CUTS_PATH);
      if (!auth) return;
      const id = idOf(ctx);
      if (id === null) return notFound(ctx, auth, 'cash-cuts', CASH_CUTS_PATH);
      const result = await api.getCashCut(credentials(auth), id);
      if (!result.ok) return apiFailure(ctx, result, auth, CASH_CUTS_PATH, 'cash-cuts');
      // Gerente y Administrador reciben siempre el detalle; el resultado es solo del Cajero (PR 3).
      if (result.data.view !== 'detalle') return notFound(ctx, auth, 'cash-cuts', CASH_CUTS_PATH);
      send(ctx, 200, views.cashCutDetail({ context: auth, data: result.data.detail }));
    },

    async outOfCut(ctx) {
      const auth = await managerSession(ctx, CASH_OUT_OF_CUT_PATH);
      if (!auth) return;
      const result = await api.cashOutOfCut(credentials(auth), pageOf(ctx));
      if (!result.ok) return apiFailure(ctx, result, auth, CASH_OUT_OF_CUT_PATH, 'cash-out-of-cut');
      send(ctx, 200, views.cashOutOfCut({ context: auth, data: result.data }));
    },

    async methods(ctx) {
      const auth = await managerSession(ctx, CASH_METHODS_PATH);
      if (!auth) return;
      return renderMethods(ctx, 200, auth, { name: '', countMode: 'importe' }, {}, okNotice(ctx));
    },

    async createMethod(ctx) {
      const fields = await readClosedForm(ctx, CREATE_FIELDS, FORM_LIMIT);
      if (fields.get('action') !== 'create') invalidForm(ctx);
      const auth = await managerSession(ctx, CASH_METHODS_PATH);
      if (!auth) return;
      const values = { name: fields.get('name') ?? '', countMode: fields.get('countMode') ?? '' };
      const result = await api.createPaymentMethod(credentials(auth, fields), values);
      if (result.ok) {
        logger.info('payment_method_created', { code: result.data.method.code });
        return seeOther(ctx, `${CASH_METHODS_PATH}?ok=created`);
      }
      const errors = fieldErrors(result);
      if (errors) return renderMethods(ctx, 422, auth, values, errors);
      return apiFailure(ctx, result, auth, CASH_METHODS_PATH, 'cash-methods');
    },

    async methodPage(ctx) {
      const auth = await managerSession(ctx, CASH_METHODS_PATH);
      if (!auth) return;
      const code = codeOf(ctx);
      if (code === null) return notFound(ctx, auth, 'cash-methods', CASH_METHODS_PATH);
      const method = await findMethod(ctx, auth, code);
      if (method === undefined) return;
      if (method === null) return notFound(ctx, auth, 'cash-methods', CASH_METHODS_PATH);
      send(ctx, 200, views.paymentMethodForm({ context: auth, method, values: methodValues(method) }));
    },

    async updateMethod(ctx) {
      const fields = await readClosedForm(ctx, UPDATE_FIELDS, FORM_LIMIT);
      if (fields.get('action') !== 'save') invalidForm(ctx);
      const versionText = fields.get('version') ?? '';
      if (!VERSION.test(versionText)) invalidForm(ctx);
      const active = fields.get('active');
      if (active !== undefined && active !== '1' && active !== '0') invalidForm(ctx);
      const code = codeOf(ctx);
      const auth = await managerSession(ctx, code ? cashMethodEditPath(code) : CASH_METHODS_PATH);
      if (!auth) return;
      if (code === null) return notFound(ctx, auth, 'cash-methods', CASH_METHODS_PATH);
      const isCash = code === CASH_METHOD_CASH;
      // Efectivo: solo el nombre (D-T2-5); los demás campos ni se mandan.
      const countMode = fields.get('countMode');
      const input = {
        name: fields.get('name') ?? '',
        version: Number(versionText),
        ...(isCash || countMode === undefined ? {} : { countMode }),
        ...(isCash || active === undefined ? {} : { active: active === '1' }),
      };
      const result = await api.updatePaymentMethod(credentials(auth, fields), code, input);
      if (result.ok) {
        logger.info('payment_method_updated', { code, version: result.data.method.version });
        return seeOther(ctx, `${CASH_METHODS_PATH}?ok=saved`);
      }
      const values: PaymentMethodFormValues = { name: input.name, countMode: countMode ?? '', active: active ?? '1' };
      if (isHttpError(result, 409, CASH_ERROR_CODES.CASH_VERSION_CONFLICT) || isHttpError(result, 409, CASH_ERROR_CODES.PAYMENT_METHOD_PROTECTED)) {
        logger.info('payment_method_conflict', { code });
        const method = await findMethod(ctx, auth, code);
        if (method === undefined) return;
        if (method === null) return notFound(ctx, auth, 'cash-methods', CASH_METHODS_PATH);
        const title = isHttpError(result, 409, CASH_ERROR_CODES.PAYMENT_METHOD_PROTECTED) ? 'Efectivo no se puede desactivar ni cambiar de conteo.' : 'Otra persona cambió esta forma de pago mientras tanto.';
        return send(ctx, 409, views.paymentMethodForm({ context: auth, method, values: methodValues(method), notices: [conflict(title)] }));
      }
      const errors = fieldErrors(result);
      if (errors) {
        const method = await findMethod(ctx, auth, code);
        if (method === undefined) return;
        if (method === null) return notFound(ctx, auth, 'cash-methods', CASH_METHODS_PATH);
        return send(ctx, 422, views.paymentMethodForm({ context: auth, method, values, errors }));
      }
      return apiFailure(ctx, result, auth, CASH_METHODS_PATH, 'cash-methods');
    },

    async methodHistory(ctx) {
      const auth = await managerSession(ctx, CASH_METHODS_PATH);
      if (!auth) return;
      const code = codeOf(ctx);
      if (code === null) return notFound(ctx, auth, 'cash-methods', CASH_METHODS_PATH);
      const result = await api.paymentMethodHistory(credentials(auth), code);
      if (!result.ok) return apiFailure(ctx, result, auth, CASH_METHODS_PATH, 'cash-methods');
      send(ctx, 200, views.paymentMethodHistory({ context: auth, data: result.data }));
    },

    async float(ctx) {
      const auth = await managerSession(ctx, CASH_FLOAT_PATH);
      if (!auth) return;
      return renderFloat(ctx, 200, auth, null, {}, okNotice(ctx));
    },

    async saveFloat(ctx) {
      const fields = await readClosedForm(ctx, FLOAT_FIELDS, FORM_LIMIT);
      if (fields.get('action') !== 'save') invalidForm(ctx);
      const versionText = fields.get('version') ?? '';
      if (!VERSION.test(versionText)) invalidForm(ctx);
      const auth = await managerSession(ctx, CASH_FLOAT_PATH);
      if (!auth) return;
      const raw = fields.get('amountCents') ?? '';
      // parsePesos devuelve null para un campo vacío y para cero: aquí el cero es un fondo válido.
      const parsed = parsePesos(raw);
      const amountCents = parsed === undefined ? undefined : parsed === null ? (raw.trim() === '' ? undefined : 0) : parsed;
      if (amountCents === undefined) return renderFloat(ctx, 422, auth, raw, { amountCents: 'Escribe un importe en pesos, por ejemplo 1000 o 1000.50.' });
      const result = await api.setCashFloat(credentials(auth, fields), { amountCents, version: Number(versionText) });
      if (result.ok) {
        logger.info('cash_float_updated', { version: result.data.setting.version });
        return seeOther(ctx, `${CASH_FLOAT_PATH}?ok=float`);
      }
      if (isHttpError(result, 409, CASH_ERROR_CODES.CASH_VERSION_CONFLICT)) {
        logger.info('cash_float_conflict', {});
        return renderFloat(ctx, 409, auth, null, {}, [conflict('Otra persona cambió el fondo sugerido mientras tanto.')]);
      }
      const errors = fieldErrors(result);
      if (errors) return renderFloat(ctx, 422, auth, raw, errors);
      return apiFailure(ctx, result, auth, CASH_FLOAT_PATH, 'cash-float');
    },
  };
  return Object.freeze(controller);
}
