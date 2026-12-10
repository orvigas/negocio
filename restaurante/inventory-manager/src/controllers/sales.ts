import { SALES_MANAGER_ROLES, SALES_ROLES, isPublicBusinessId, pesos, type AdminApiClient, type AdminApiResult, type PublicBusinessId } from '@restaurante/contracts';
import type { Logger } from '@restaurante/web';

import type { InventoryConfig } from '../config.ts';
import { clearSessionId } from '../session.ts';
import type { HeaderSection, Views } from '../views/index.ts';
import { SALES_LINKS_PATH, SALES_PATH, SALES_PENDING_PATH, SALE_LINK_EDIT_PATH, SALE_NEW_PATH, SALE_LINK_HISTORY_PATH, linksPathFor, saleCancelPath, salePath } from '../views/sales.ts';
import { createControllerKit, type Ctx, type Session } from './common.ts';
import { httpFailure, queryText } from './inventory-common.ts';

/**
 * Pantallas de gestión de las ventas (REQ-F-056, PR 2): lista del día, detalle, anulación, pendientes y
 * enlaces con su historial. El punto de venta (alta, PR 3) está en sale-pos.ts. La lista y el detalle son de los
 * tres roles de ventas (el Cajero, solo hoy y sin costos: la API ya lo decide); la anulación, los
 * pendientes y los enlaces, solo de administradores y gerentes. La API es la autoridad: aquí solo se
 * evita pintar lo que no se puede usar. Nunca se registran importes, motivos ni nombres.
 */

type Handler = (ctx: Ctx) => Promise<void>;

export interface SalesController {
  list: Handler;
  detail: Handler;
  cancelPage: Handler;
  cancel: Handler;
  pending: Handler;
  links: Handler;
  linkPage: Handler;
  saveLink: Handler;
  removeLink: Handler;
  linkHistory: Handler;
}

const FORBIDDEN = 'No tienes permiso para esta sección de ventas.';
const CANCEL_FIELDS = ['_csrf', 'action', 'reason'] as const;
const LINK_FIELDS = ['_csrf', 'action', 'negocio', 'unidad', 'version', 'itemId', 'quantity'] as const;
const REMOVE_FIELDS = ['_csrf', 'negocio', 'unidad', 'version'] as const;
const FORM_LIMIT = 4 * 1024;
/** Forma de una clave de unidad (`p12:pieza`, `p12:v:grande`; la de packages/core/sales/sale-units.ts). */
const UNIT_KEY = /^p[1-9]\d{0,9}:(?:pieza|orden|unidad|v:.+)$/u;
const VERSION = /^[1-9]\d{0,9}$/;

const BACK: Readonly<Partial<Record<HeaderSection, string>>> = Object.freeze({ sales: SALES_PATH, 'sales-pending': SALES_PENDING_PATH, 'sales-links': SALES_LINKS_PATH });

export function createSalesController({ config, api, views, logger }: { config: InventoryConfig; api: AdminApiClient; views: Views; logger: Logger }): SalesController {
  const kit = createControllerKit({ config, api, views, logger });
  const { send, seeOther, credentials, fieldErrors, idOf, readClosedForm, isUnavailable, failureReason } = kit;

  const backTo = (ctx: Ctx, returnTo: string): string => (ctx.method === 'GET' ? (ctx.querystring === '' ? ctx.path : `${ctx.path}?${ctx.querystring}`) : returnTo);
  const notFound = (ctx: Ctx, auth: Session, section: HeaderSection = 'sales') => kit.notFound(ctx, { context: auth, section, backHref: BACK[section] ?? SALES_PATH, backLabel: 'Volver a ventas' });

  async function sessionFor(ctx: Ctx, returnTo: string, roles: readonly string[]): Promise<Session | null> {
    const auth = await kit.session(ctx, backTo(ctx, returnTo));
    if (!auth) return null;
    if (!roles.includes(auth.user.role)) {
      kit.forbidden(ctx, auth, FORBIDDEN);
      return null;
    }
    return auth;
  }
  const salesSession = (ctx: Ctx, returnTo: string) => sessionFor(ctx, returnTo, SALES_ROLES);
  const managerSession = (ctx: Ctx, returnTo: string) => sessionFor(ctx, returnTo, SALES_MANAGER_ROLES);

  /** Respuestas de la API que no son de dominio: 401 -> acceso, 403 con su texto, 404 y el resto -> 503. */
  function apiFailure(ctx: Ctx, result: AdminApiResult<unknown>, auth: Session, returnTo: string, section: HeaderSection = 'sales'): void {
    if (!result.ok && result.kind === 'http') {
      if (result.status === 401) {
        clearSessionId(ctx, config.isProduction);
        return kit.toLogin(ctx, backTo(ctx, returnTo));
      }
      if (result.status === 403) {
        logger.warn('admin_forbidden', { path: ctx.path, userId: auth.user.id });
        return send(ctx, 403, views.message({ title: 'Sin permiso', notice: { tone: 'error', title: result.error.message }, context: auth, section, backHref: BACK[section] ?? SALES_PATH, backLabel: 'Volver a ventas' }));
      }
      if (result.status === 404) return notFound(ctx, auth, section);
    }
    return kit.unavailable(ctx, failureReason(result), auth, undefined, section);
  }

  /** Negocio y clave de unidad de la query o del formulario; null si no tienen la forma esperada. */
  const unitOf = (business: string | undefined, key: string | undefined): { business: PublicBusinessId; key: string } | null =>
    business !== undefined && isPublicBusinessId(business) && key !== undefined && key.length <= 64 && UNIT_KEY.test(key) ? { business, key } : null;

  async function renderLinkForm(ctx: Ctx, status: number, auth: Session, { business, key: unitKey }: { business: PublicBusinessId; key: string }, values: { itemId: string; quantity: string } | null, errors: Record<string, string> = {}, conflict = false): Promise<void> {
    const [list, items] = await Promise.all([api.saleLinks(credentials(auth), business), api.saleLinkItems(credentials(auth))]);
    if (!list.ok) return apiFailure(ctx, list, auth, SALES_LINKS_PATH, 'sales-links');
    if (!items.ok) return apiFailure(ctx, items, auth, SALES_LINKS_PATH, 'sales-links');
    const entry = list.data.units.find(({ unit }) => unit.key === unitKey);
    if (!entry) return notFound(ctx, auth, 'sales-links');
    const current = entry.link;
    send(
      ctx,
      status,
      views.saleLinkForm({
        context: auth,
        unit: entry.unit,
        version: current?.version ?? null,
        items: items.data.items,
        values: values ?? { itemId: current ? String(current.itemId) : '', quantity: current ? current.quantity.replace(/\.?0+$/, '') : '' },
        errors,
        notices: conflict ? [views.notice({ tone: 'warning', urgent: true, title: 'Otra persona cambió este enlace mientras lo editabas.', paragraphs: ['Se muestra el enlace vigente. Revisa y vuelve a guardar si sigue haciendo falta.'] })] : [],
      }),
    );
  }

  return Object.freeze<SalesController>({
    async list(ctx) {
      const auth = await salesSession(ctx, SALES_PATH);
      if (!auth) return;
      const q = ctx.query;
      const filter = { fecha: queryText(q.fecha), negocio: queryText(q.negocio), estado: queryText(q.estado) };
      const result = await api.listSales(credentials(auth), { date: filter.fecha, business: filter.negocio, status: filter.estado, page: queryText(q.pagina) });
      const ok = queryText(q.ok);
      const notices = ok === 'cancelled' ? [views.notice({ tone: 'success', title: 'Venta anulada.' })] : [];
      if (result.ok) return send(ctx, 200, views.salesList({ context: auth, data: result.data, filter: { ...filter, fecha: filter.fecha || result.data.date }, notices }));
      const errors = fieldErrors(result);
      if (errors) return send(ctx, 422, views.salesList({ context: auth, data: null, filter, errors }));
      return apiFailure(ctx, result, auth, SALES_PATH);
    },

    async detail(ctx) {
      const auth = await salesSession(ctx, SALES_PATH);
      if (!auth) return;
      const id = idOf(ctx);
      if (id === null) return notFound(ctx, auth);
      const result = await api.getSale(credentials(auth), id);
      if (!result.ok) return apiFailure(ctx, result, auth, salePath(id));
      const ok = queryText(ctx.query.ok);
      // PR 3: el paso 3 del punto de venta es este detalle, con el folio y, si se calculó, el cambio (no se guarda).
      const change = queryText(ctx.query.cambio);
      const notices =
        ok === 'cancelled'
          ? [views.notice({ tone: 'success', title: 'Venta anulada.', paragraphs: ['Lo que descontó volvió al inventario.'] })]
          : ok === 'created'
            ? [
                views.notice({
                  tone: 'success',
                  title: `Venta registrada, folio ${result.data.sale.folio}.`,
                  paragraphs: /^\d{1,10}$/.test(change) ? [`Cambio: ${pesos(Number(change))}.`] : [],
                  links: [{ href: SALE_NEW_PATH, label: 'Nueva venta' }],
                }),
              ]
            : [];
      send(ctx, 200, views.saleDetail({ context: auth, data: result.data, notices }));
    },

    async cancelPage(ctx) {
      const auth = await managerSession(ctx, SALES_PATH);
      if (!auth) return;
      const id = idOf(ctx);
      if (id === null) return notFound(ctx, auth);
      const result = await api.getSale(credentials(auth), id);
      if (!result.ok) return apiFailure(ctx, result, auth, saleCancelPath(id));
      if (result.data.sale.status !== 'vigente') return seeOther(ctx, salePath(id));
      send(ctx, 200, views.saleCancelForm({ context: auth, data: result.data, reason: '' }));
    },

    async cancel(ctx) {
      const fields = await readClosedForm(ctx, CANCEL_FIELDS, FORM_LIMIT);
      if (fields.get('action') !== 'cancel') ctx.throw(400, 'El formulario tiene valores imposibles.', { code: 'INVALID_FORM' });
      const id = idOf(ctx);
      const auth = await managerSession(ctx, id === null ? SALES_PATH : saleCancelPath(id));
      if (!auth) return;
      if (id === null) return notFound(ctx, auth);
      const reason = fields.get('reason') ?? '';
      const result = await api.cancelSale(credentials(auth, fields), id, { reason });
      if (result.ok) return seeOther(ctx, `${salePath(id)}?ok=cancelled`);
      // Doble envío o anulada por otra persona: el detalle ya la muestra «Anulada».
      if (httpFailure(result, 409)) {
        logger.info('sale_cancel_rejected', { saleId: id, code: result.error.code });
        return seeOther(ctx, salePath(id));
      }
      const errors = fieldErrors(result);
      if (!errors) return apiFailure(ctx, result, auth, saleCancelPath(id));
      const found = await api.getSale(credentials(auth), id);
      if (!found.ok) return apiFailure(ctx, found, auth, saleCancelPath(id));
      send(ctx, 422, views.saleCancelForm({ context: auth, data: found.data, reason, errors }));
    },

    async pending(ctx) {
      const auth = await managerSession(ctx, SALES_PENDING_PATH);
      if (!auth) return;
      const q = ctx.query;
      const filter = { desde: queryText(q.desde), hasta: queryText(q.hasta) };
      const result = await api.salePending(credentials(auth), { from: filter.desde, to: filter.hasta, page: queryText(q.pagina) });
      if (result.ok) return send(ctx, 200, views.salePending({ context: auth, data: result.data, filter: { desde: filter.desde || result.data.from, hasta: filter.hasta || result.data.to } }));
      const errors = fieldErrors(result);
      if (errors) return send(ctx, 422, views.salePending({ context: auth, data: null, filter, errors }));
      return apiFailure(ctx, result, auth, SALES_PENDING_PATH, 'sales-pending');
    },

    async links(ctx) {
      const auth = await managerSession(ctx, SALES_LINKS_PATH);
      if (!auth) return;
      const business = queryText(ctx.query.negocio);
      const result = await api.saleLinks(credentials(auth), business || undefined);
      if (!result.ok) {
        // Un negocio desconocido en la query no es un fallo del servicio: 404.
        if (fieldErrors(result)) return notFound(ctx, auth, 'sales-links');
        return apiFailure(ctx, result, auth, SALES_LINKS_PATH, 'sales-links');
      }
      const ok = queryText(ctx.query.ok);
      const notices = ok === 'saved' ? [views.notice({ tone: 'success', title: 'Enlace guardado.', paragraphs: ['Se aplica a las ventas siguientes.'] })] : ok === 'removed' ? [views.notice({ tone: 'success', title: 'Enlace quitado.', paragraphs: ['Las ventas siguientes de esa unidad quedarán «Sin descuento».'] })] : [];
      send(ctx, 200, views.saleLinks({ context: auth, data: result.data, notices }));
    },

    async linkPage(ctx) {
      const auth = await managerSession(ctx, SALES_LINKS_PATH);
      if (!auth) return;
      const unit = unitOf(queryText(ctx.query.negocio), queryText(ctx.query.unidad));
      if (unit === null) return notFound(ctx, auth, 'sales-links');
      await renderLinkForm(ctx, 200, auth, unit, null);
    },

    async saveLink(ctx) {
      const fields = await readClosedForm(ctx, LINK_FIELDS, FORM_LIMIT);
      if (fields.get('action') !== 'save') ctx.throw(400, 'El formulario tiene valores imposibles.', { code: 'INVALID_FORM' });
      const unit = unitOf(fields.get('negocio'), fields.get('unidad'));
      const versionText = fields.get('version') ?? '';
      if (versionText !== '' && !VERSION.test(versionText)) ctx.throw(400, 'El formulario tiene valores imposibles.', { code: 'INVALID_FORM' });
      const auth = await managerSession(ctx, SALES_LINKS_PATH);
      if (!auth) return;
      if (unit === null) return notFound(ctx, auth, 'sales-links');
      const values = { itemId: fields.get('itemId') ?? '', quantity: fields.get('quantity') ?? '' };
      const result = await api.setSaleLink(credentials(auth, fields), unit.key, { itemId: values.itemId, quantity: values.quantity, ...(versionText ? { version: Number(versionText) } : {}) });
      if (result.ok) return seeOther(ctx, `${linksPathFor(unit.business)}&ok=saved`);
      if (httpFailure(result, 409)) {
        logger.info('sale_link_conflict', { code: result.error.code });
        return renderLinkForm(ctx, 409, auth, unit, null, {}, true);
      }
      const errors = fieldErrors(result);
      if (errors) return renderLinkForm(ctx, 422, auth, unit, values, errors);
      if (isUnavailable(result)) logger.warn('api_unavailable', { path: ctx.path, reason: failureReason(result) });
      return apiFailure(ctx, result, auth, SALE_LINK_EDIT_PATH, 'sales-links');
    },

    async removeLink(ctx) {
      const fields = await readClosedForm(ctx, REMOVE_FIELDS, FORM_LIMIT);
      const unit = unitOf(fields.get('negocio'), fields.get('unidad'));
      const versionText = fields.get('version') ?? '';
      if (!VERSION.test(versionText)) ctx.throw(400, 'El formulario tiene valores imposibles.', { code: 'INVALID_FORM' });
      const auth = await managerSession(ctx, SALES_LINKS_PATH);
      if (!auth) return;
      if (unit === null) return notFound(ctx, auth, 'sales-links');
      const { business } = unit;
      const result = await api.removeSaleLink(credentials(auth, fields), unit.key, Number(versionText));
      if (result.ok) return seeOther(ctx, `${linksPathFor(business)}&ok=removed`);
      // 409: otro lo cambió; 404: otro ya lo quitó (o la unidad salió del menú). Se repinta la lista vigente.
      if (httpFailure(result, 409) || httpFailure(result, 404)) {
        logger.info('sale_link_conflict', { code: result.ok ? '' : result.kind === 'http' ? result.error.code : '' });
        const list = await api.saleLinks(credentials(auth), business);
        if (!list.ok) return apiFailure(ctx, list, auth, SALES_LINKS_PATH, 'sales-links');
        return send(ctx, 409, views.saleLinks({ context: auth, data: list.data, notices: [views.notice({ tone: 'warning', urgent: true, title: 'Otra persona cambió o quitó ese enlace mientras tanto.', paragraphs: ['Revisa el enlace vigente y vuelve a intentarlo si sigue haciendo falta.'] })] }));
      }
      return apiFailure(ctx, result, auth, SALES_LINKS_PATH, 'sales-links');
    },

    async linkHistory(ctx) {
      const auth = await managerSession(ctx, SALE_LINK_HISTORY_PATH);
      if (!auth) return;
      const unit = unitOf(queryText(ctx.query.negocio), queryText(ctx.query.unidad));
      if (unit === null) return notFound(ctx, auth, 'sales-links');
      const result = await api.saleLinkHistory(credentials(auth), unit.key);
      if (!result.ok) return apiFailure(ctx, result, auth, SALES_LINKS_PATH, 'sales-links');
      send(ctx, 200, views.saleLinkHistory({ context: auth, data: result.data }));
    },
  });
}
