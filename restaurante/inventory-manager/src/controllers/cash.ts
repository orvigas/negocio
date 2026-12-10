import { CASH_ERROR_CODES, CASH_MANAGER_ROLES, CASH_METHOD_CASH, CASH_ROLES, SALE_PAYMENT_CODE, type AdminApiClient, type AdminApiResult, type CashStateResponse, type PaymentMethodDto } from '@restaurante/contracts';
import { assertSameOrigin, readFormBody, type Logger, type SafeHtml } from '@restaurante/web';

import type { InventoryConfig } from '../config.ts';
import { clearSessionId } from '../session.ts';
import {
  CASH_CUTS_PATH,
  CASH_FLOAT_PATH,
  CASH_METHODS_PATH,
  CASH_MOVEMENTS_PATH,
  CASH_NOTE_FIELD,
  CASH_OUT_OF_CUT_PATH,
  CASH_PATH,
  CASH_X_PATH,
  CASH_Z_PATH,
  MOVEMENT_AMOUNT_FIELD,
  MOVEMENT_REASON_FIELD,
  MOVEMENT_TYPE_FIELD,
  OTHER_COINS_FIELD,
  cashCutPath,
  cashMethodEditPath,
  countAmountField,
  denominationField,
  readCountFields,
  type PaymentMethodFormValues,
} from '../views/cash.ts';
import type { HeaderSection, Views } from '../views/index.ts';
import { parsePesos, pesosInput } from '../views/sales-pos.ts';
import { createControllerKit, isHttpError, type Ctx, type Session } from './common.ts';
import { newRequestId, queryText } from './inventory-common.ts';

/**
 * Caja (REQ-F-057). Operación (PR 3; Cajero, Gerente y Administrador): apertura con el conteo del fondo, entradas y
 * retiros, y el corte Z ciego con su resultado. Gestión (PR 2; solo Administrador y Gerente): corte X, historial y
 * detalle de los Z, «Fuera de corte», catálogo de formas de pago y fondo sugerido. Formularios POST con redirección
 * 303, sin JavaScript; una `clave` oculta por formulario hace idempotente cada escritura (un doble envío, la recarga o
 * el botón atrás no duplican nada). La API es la autoridad (403 a cualquier otro rol) y nunca manda lo esperado al
 * Cajero. Nunca se registran importes, nombres, notas ni motivos: solo ids, códigos y versiones.
 */

type Handler = (ctx: Ctx) => Promise<void>;

export interface CashController {
  home: Handler;
  open: Handler;
  movements: Handler;
  addMovement: Handler;
  closePage: Handler;
  close: Handler;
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

const OK_NOTICES: Readonly<Record<string, string>> = Object.freeze({
  created: 'Forma de pago agregada.',
  saved: 'Cambios guardados.',
  float: 'Fondo sugerido guardado.',
  abierta: 'Caja abierta. Ya se puede vender.',
  movimiento: 'Movimiento registrado.',
});
/** Avisos de la caja cerrada al llegar a una pantalla que la necesita abierta. */
const WARNING_NOTICES: Readonly<Record<string, string>> = Object.freeze({ cerrada: 'La caja está cerrada: ábrela para registrar movimientos o hacer el corte.' });
const REQUEST_ID = /^[A-Za-z0-9_-]{16,64}$/u;
const SESSION_ID = /^[1-9]\d{0,9}$/u;
const DENOMINATION_NAME = /^d\.[a-z]{1,10}-\d{1,7}$/u;
const AMOUNT_NAME = /^m\.(.{1,16})$/su;
const OPEN_FIELDS = new Set(['_csrf', 'action', 'clave', OTHER_COINS_FIELD, CASH_NOTE_FIELD]);
const CLOSE_FIELDS = new Set(['_csrf', 'action', 'clave', 'sesion', OTHER_COINS_FIELD]);
const MOVEMENT_FIELDS = new Set(['_csrf', 'action', 'clave', MOVEMENT_TYPE_FIELD, MOVEMENT_AMOUNT_FIELD, MOVEMENT_REASON_FIELD]);
const COUNT_LIMIT = 8 * 1024;

/**
 * Importe en pesos de un campo: vacío, null (lo decide la API: el Z pide escribir 0 y un movimiento sin importe se
 * rechaza); «0», 0; un texto que no es un importe válido (`1,000.00`, `abc`, `12.345`), undefined, que el formulario
 * marca junto a su campo (422) sin llamar a la API: nunca se lee como $0 (DEF-006).
 */
function pesosOrZero(raw: string | undefined): number | null | undefined {
  if ((raw ?? '').trim() === '') return null;
  const amount = parsePesos(raw);
  return amount === undefined ? undefined : (amount ?? 0);
}

/** Errores de un conteo de la API (`count.<clave>`, `cash.otherCents`, `amounts.<código>`) a los campos del formulario. */
function countErrors(errors: Record<string, string>, prefix: 'count' | 'cash'): Record<string, string> {
  const mapped: Record<string, string> = {};
  for (const [key, message] of Object.entries(errors)) {
    const field =
      key === `${prefix}.otherCents`
        ? OTHER_COINS_FIELD
        : key.startsWith(`${prefix}.`) && key !== `${prefix}.pieces`
          ? denominationField(key.slice(prefix.length + 1))
          : key.startsWith('amounts.')
            ? countAmountField(key.slice('amounts.'.length))
            : key === 'note'
              ? CASH_NOTE_FIELD
              : '';
    mapped[field] = mapped[field] && field === '' ? `${mapped[field]} ${message}` : message;
  }
  return mapped;
}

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
        return send(ctx, 403, views.message({ title: 'Sin permiso', notice: { tone: 'error', title: result.error.message }, context: auth, section, backHref: CASH_PATH, backLabel: 'Volver a la caja' }));
      }
      if (result.status === 404) return notFound(ctx, auth, section, returnTo);
    }
    if (isUnavailable(result)) logger.warn('api_unavailable', { path: ctx.path, reason: failureReason(result) });
    return kit.unavailable(ctx, failureReason(result), auth, undefined, section);
  }

  const okNotice = (ctx: Ctx): SafeHtml[] => {
    const key = queryText(ctx.query.ok);
    const text = OK_NOTICES[key];
    if (text) return [views.notice({ tone: 'success', title: text })];
    const warning = WARNING_NOTICES[key];
    return warning ? [views.notice({ tone: 'warning', title: warning })] : [];
  };

  async function operatorSession(ctx: Ctx, returnTo: string): Promise<Session | null> {
    const auth = await kit.session(ctx, backTo(ctx, returnTo));
    if (!auth) return null;
    if (!CASH_ROLES.includes(auth.user.role)) {
      kit.forbidden(ctx, auth, 'No tienes permiso para operar la caja.');
      return null;
    }
    return auth;
  }
  const isManager = (auth: Session): boolean => CASH_MANAGER_ROLES.includes(auth.user.role);

  /** Formulario del mismo origen cuyos campos cumple `allowed`; otro campo, 400. */
  async function readForm(ctx: Ctx, allowed: (name: string) => boolean): Promise<Map<string, string>> {
    assertSameOrigin(ctx, logger);
    const fields = await readFormBody(ctx, { limit: COUNT_LIMIT });
    if ([...fields.keys()].some((name) => !allowed(name))) ctx.throw(400, 'El formulario tiene campos desconocidos.', { code: 'INVALID_FORM' });
    return fields;
  }

  async function cashStateOf(ctx: Ctx, auth: Session, section: HeaderSection): Promise<CashStateResponse | null> {
    const state = await api.cashState(credentials(auth));
    if (state.ok) return state.data;
    apiFailure(ctx, state, auth, CASH_PATH, section);
    return null;
  }

  /** Error general con foco (la caja cambió, la API no respondió…), sin perder lo escrito. */
  const urgent = (title: string, paragraphs: string[] = []) => views.notice({ tone: 'error', urgent: true, title, paragraphs });
  const unavailableNotice = () => urgent('No se pudo conectar con el sistema.', ['No se guardó nada. Tus datos siguen aquí: inténtalo de nuevo en unos segundos.']);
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
    async home(ctx) {
      const auth = await operatorSession(ctx, CASH_PATH);
      if (!auth) return;
      const state = await cashStateOf(ctx, auth, 'cash-session');
      if (!state) return;
      const notices = okNotice(ctx);
      if (state.session === null) return send(ctx, 200, views.cashOpen({ context: auth, state, values: {}, requestId: newRequestId(), notices }));
      send(ctx, 200, views.cashSession({ context: auth, state, manager: isManager(auth), notices }));
    },

    async open(ctx) {
      const fields = await readForm(ctx, (name) => OPEN_FIELDS.has(name) || DENOMINATION_NAME.test(name));
      const action = fields.get('action') ?? '';
      const requestId = fields.get('clave') ?? '';
      if ((action !== 'open' && action !== 'review') || !REQUEST_ID.test(requestId)) invalidForm(ctx);
      const auth = await operatorSession(ctx, CASH_PATH);
      if (!auth) return;
      const state = await cashStateOf(ctx, auth, 'cash-session');
      if (!state) return;
      const values = Object.fromEntries(fields);
      const render = (status: number, errors: Record<string, string> = {}, notices: SafeHtml[] = [], clave = requestId) => send(ctx, status, views.cashOpen({ context: auth, state, values, requestId: clave, errors, notices }));
      const count = readCountFields(values, state.denominations);
      if (Object.keys(count.errors).length > 0) return render(422);
      if (action === 'review') return render(200);
      const note = (fields.get(CASH_NOTE_FIELD) ?? '').trim();
      const result = await api.openCash(credentials(auth, fields), { count: { pieces: count.pieces, otherCents: count.otherCents }, ...(note === '' ? {} : { note }) }, requestId);
      if (result.ok) {
        logger.info(result.data.replayed ? 'cash_open_replayed' : 'cash_opened', { sessionId: result.data.session.id });
        return seeOther(ctx, `${CASH_PATH}?ok=abierta`);
      }
      if (isHttpError(result, 409, CASH_ERROR_CODES.CASH_SESSION_OPEN)) {
        logger.info('cash_open_conflict', { path: ctx.path });
        const current = await cashStateOf(ctx, auth, 'cash-session');
        if (!current) return;
        return send(ctx, 409, views.cashSession({ context: auth, state: current, manager: isManager(auth), notices: [urgent(result.ok || result.kind !== 'http' ? '' : result.error.message, ['Tu conteo no se guardó: la caja ya estaba abierta.'])] }));
      }
      if (isHttpError(result, 409, CASH_ERROR_CODES.IDEMPOTENCY_KEY_REUSED)) return render(409, {}, [urgent('Esta pantalla ya se usó para abrir la caja.', ['Revisa el estado de la caja antes de volver a intentarlo.'])], newRequestId());
      const errors = fieldErrors(result);
      if (errors) return render(422, countErrors(errors, 'count'));
      if (isUnavailable(result)) {
        logger.warn('api_unavailable', { path: ctx.path, reason: failureReason(result) });
        return render(503, {}, [unavailableNotice()]);
      }
      return apiFailure(ctx, result, auth, CASH_PATH, 'cash-session');
    },

    async movements(ctx) {
      const auth = await operatorSession(ctx, CASH_MOVEMENTS_PATH);
      if (!auth) return;
      const result = await api.cashMovements(credentials(auth));
      if (!result.ok) return apiFailure(ctx, result, auth, CASH_MOVEMENTS_PATH, 'cash-movements');
      const state = await cashStateOf(ctx, auth, 'cash-movements');
      if (!state) return;
      if (state.session === null) return seeOther(ctx, `${CASH_PATH}?ok=cerrada`);
      send(ctx, 200, views.cashMovements({ context: auth, movements: result.data.movements, values: {}, requestId: newRequestId(), notices: okNotice(ctx) }));
    },

    async addMovement(ctx) {
      const fields = await readForm(ctx, (name) => MOVEMENT_FIELDS.has(name));
      const requestId = fields.get('clave') ?? '';
      if (fields.get('action') !== 'save' || !REQUEST_ID.test(requestId)) invalidForm(ctx);
      const auth = await operatorSession(ctx, CASH_MOVEMENTS_PATH);
      if (!auth) return;
      const values = Object.fromEntries(fields);
      const render = async (status: number, errors: Record<string, string>, notices: SafeHtml[] = []) => {
        const list = await api.cashMovements(credentials(auth));
        send(ctx, status, views.cashMovements({ context: auth, movements: list.ok ? list.data.movements : [], values, requestId, errors, notices }));
      };
      const amount = pesosOrZero(fields.get(MOVEMENT_AMOUNT_FIELD));
      if (amount === undefined) return render(422, { [MOVEMENT_AMOUNT_FIELD]: 'Escribe un importe en pesos, por ejemplo 200 o 200.50.' });
      const result = await api.addCashMovement(credentials(auth, fields), { type: fields.get(MOVEMENT_TYPE_FIELD) ?? '', amountCents: amount ?? 0, reason: fields.get(MOVEMENT_REASON_FIELD) ?? '' }, requestId);
      if (result.ok) {
        logger.info(result.data.replayed ? 'cash_movement_replayed' : 'cash_movement_added', { movementId: result.data.movement.id });
        return seeOther(ctx, `${CASH_MOVEMENTS_PATH}?ok=movimiento`);
      }
      if (isHttpError(result, 409, CASH_ERROR_CODES.CASH_SESSION_CLOSED)) return seeOther(ctx, `${CASH_PATH}?ok=cerrada`);
      if (isHttpError(result, 409, CASH_ERROR_CODES.IDEMPOTENCY_KEY_REUSED)) return render(409, {}, [urgent('Este formulario ya registró un movimiento.', ['Revisa la lista antes de registrar otro.'])]);
      const errors = fieldErrors(result);
      if (errors) {
        const mapped = Object.fromEntries(Object.entries(errors).map(([key, message]) => [key === 'type' ? MOVEMENT_TYPE_FIELD : key === 'amountCents' ? MOVEMENT_AMOUNT_FIELD : key === 'reason' ? MOVEMENT_REASON_FIELD : '', message]));
        return render(422, mapped);
      }
      if (isUnavailable(result)) {
        logger.warn('api_unavailable', { path: ctx.path, reason: failureReason(result) });
        return render(503, {}, [unavailableNotice()]);
      }
      return apiFailure(ctx, result, auth, CASH_MOVEMENTS_PATH, 'cash-movements');
    },

    async closePage(ctx) {
      const auth = await operatorSession(ctx, CASH_Z_PATH);
      if (!auth) return;
      const state = await cashStateOf(ctx, auth, 'cash-z');
      if (!state) return;
      if (state.session === null) return seeOther(ctx, `${CASH_PATH}?ok=cerrada`);
      send(ctx, 200, views.cashClose({ context: auth, state, values: {}, requestId: newRequestId() }));
    },

    async close(ctx) {
      const fields = await readForm(ctx, (name) => CLOSE_FIELDS.has(name) || DENOMINATION_NAME.test(name) || AMOUNT_NAME.test(name));
      const action = fields.get('action') ?? '';
      const requestId = fields.get('clave') ?? '';
      const sessionText = fields.get('sesion') ?? '';
      if ((action !== 'confirm' && action !== 'review') || !REQUEST_ID.test(requestId) || !SESSION_ID.test(sessionText)) invalidForm(ctx);
      if ([...fields.keys()].filter((name) => AMOUNT_NAME.test(name)).length > 12) invalidForm(ctx);
      const auth = await operatorSession(ctx, CASH_Z_PATH);
      if (!auth) return;
      const state = await cashStateOf(ctx, auth, 'cash-z');
      if (!state) return;
      // Al confirmar decide la API (un reenvío del mismo Z devuelve su resultado); al calcular, si otro confirmó el Z
      // mientras se contaba o la sesión cambió, se avisa: nada se guardó.
      if (action === 'review' && (state.session === null || state.session.id !== Number(sessionText))) {
        if (state.session === null) return send(ctx, 409, views.cashOpen({ context: auth, state, values: {}, requestId: newRequestId(), notices: [urgent('La caja ya se cerró: otra persona confirmó el corte Z.', ['Tu conteo no se guardó.'])] }));
        return send(ctx, 409, views.cashClose({ context: auth, state, values: {}, requestId: newRequestId(), notices: [urgent('La caja cambió mientras contabas.', ['Tu conteo no se guardó: vuelve a contar esta caja.'])] }));
      }
      const values = Object.fromEntries(fields);
      const render = (status: number, errors: Record<string, string> = {}, notices: SafeHtml[] = []) => send(ctx, status, views.cashClose({ context: auth, state, values, requestId, errors, notices }));
      const count = readCountFields(values, state.denominations);
      const amounts: Record<string, number> = {};
      let invalid = Object.keys(count.errors).length > 0;
      // Los importes salen de lo enviado (no del estado vigente): un reenvío tras el Z repite el mismo cuerpo y la
      // API devuelve su resultado. La API valida qué formas se cuentan.
      for (const [name, raw] of fields) {
        const code = AMOUNT_NAME.exec(name)?.[1];
        if (code === undefined) continue;
        if (!SALE_PAYMENT_CODE.test(code) || code === CASH_METHOD_CASH) invalidForm(ctx);
        const amount = pesosOrZero(raw);
        if (amount === undefined) invalid = true;
        else if (amount !== null) amounts[code] = amount;
      }
      if (invalid) return render(422);
      if (action === 'review') return render(200);
      const result = await api.closeCash(credentials(auth, fields), { sessionId: Number(sessionText), cash: { pieces: count.pieces, otherCents: count.otherCents }, amounts }, requestId);
      if (result.ok) {
        logger.info(result.data.replayed ? 'cash_cut_replayed' : 'cash_cut_closed', { sessionId: result.data.result.sessionId });
        return seeOther(ctx, `${cashCutPath(result.data.result.sessionId)}?ok=corte`);
      }
      if (isHttpError(result, 409, CASH_ERROR_CODES.CASH_ALREADY_CUT) || isHttpError(result, 409, CASH_ERROR_CODES.CASH_SESSION_MISMATCH) || isHttpError(result, 409, CASH_ERROR_CODES.CASH_SESSION_CLOSED)) {
        logger.info('cash_cut_conflict', { path: ctx.path });
        const current = await cashStateOf(ctx, auth, 'cash-z');
        if (!current) return;
        const notice = urgent(result.ok || result.kind !== 'http' ? '' : result.error.message, ['Tu conteo no se guardó.']);
        return current.session === null
          ? send(ctx, 409, views.cashOpen({ context: auth, state: current, values: {}, requestId: newRequestId(), notices: [notice] }))
          : send(ctx, 409, views.cashClose({ context: auth, state: current, values: {}, requestId: newRequestId(), notices: [notice] }));
      }
      if (isHttpError(result, 409, CASH_ERROR_CODES.IDEMPOTENCY_KEY_REUSED)) return render(409, {}, [urgent('Esta pantalla ya se usó para confirmar un corte.', ['Revisa el estado de la caja: el corte no se puede recontar.'])]);
      const errors = fieldErrors(result);
      if (errors) return render(422, countErrors(errors, 'cash'));
      if (isUnavailable(result)) {
        logger.warn('api_unavailable', { path: ctx.path, reason: failureReason(result) });
        return render(503, {}, [unavailableNotice()]);
      }
      return apiFailure(ctx, result, auth, CASH_Z_PATH, 'cash-z');
    },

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
      // El Cajero ve aquí el resultado de su propio Z (PT-7); la API decide qué vista le corresponde.
      const auth = await operatorSession(ctx, CASH_CUTS_PATH);
      if (!auth) return;
      const id = idOf(ctx);
      if (id === null) return notFound(ctx, auth, 'cash-cuts', CASH_CUTS_PATH);
      const result = await api.getCashCut(credentials(auth), id);
      if (!result.ok) return apiFailure(ctx, result, auth, CASH_CUTS_PATH, 'cash-cuts');
      const notices = queryText(ctx.query.ok) === 'corte' ? [views.notice({ tone: 'success', title: 'Corte Z confirmado. La caja quedó cerrada.' })] : [];
      if (result.data.view === 'resultado') return send(ctx, 200, views.cashCutResult({ context: auth, result: result.data.result, notices }));
      send(ctx, 200, views.cashCutDetail({ context: auth, data: result.data.detail, notices }));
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
