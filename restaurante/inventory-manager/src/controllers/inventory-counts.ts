import { IDEMPOTENCY_KEY_PATTERN, type AdminApiClient, type AdminApiResult, type InventoryCountDetailResponse, type InventoryCountSheetResponse } from '@restaurante/contracts';
import { assertSameOrigin, readFormBody, type Logger, type SafeHtml } from '@restaurante/web';

import type { InventoryConfig } from '../config.ts';
import type { Views } from '../views/index.ts';
import { documentPath } from '../views/inventory-kardex.ts';
import { COUNTS_PATH, NEW_COUNT_PATH, countCapturePath, countPath, countReviewPath, type CaptureRowValues, type ReviewRowValues } from '../views/inventory-counts.ts';
import { createControllerKit, type Ctx, type Session } from './common.ts';
import { UNAVAILABLE, createInventoryAccess, httpFailure, newRequestId, queryText } from './inventory-common.ts';

/**
 * Conteos físicos en el admin (REQ-F-052, RF-T4-4, RN-T4-4 y DT-T4-1): solo administradores y gerentes (Cocina,
 * 403; CA-18). Sin JavaScript obligatorio, con POST/redirect/GET:
 *
 *   GET  /inventario/conteos                 -> lista
 *   GET  /inventario/conteos/nuevo           -> abrir (alcance); POST abre y lleva a la captura
 *   GET  /inventario/conteos/:id             -> detalle
 *   GET  /inventario/conteos/:id/captura     -> página de captura (?pagina=); POST guarda y sigue, revisa o se queda
 *   GET  /inventario/conteos/:id/revisar     -> revisión; POST aplica (303 al documento o al conteo)
 *   GET  /inventario/conteos/:id/cancelar    -> confirmación; POST cancela
 *
 * La API decide cada regla (422 por línea, 409 conteo abierto o cerrado). Los logs solo llevan la ruta, ids y
 * códigos: nunca cantidades, notas ni nombres.
 */

type Handler = (ctx: Ctx) => Promise<void>;

export interface CountController {
  list: Handler;
  newCount: Handler;
  open: Handler;
  show: Handler;
  sheet: Handler;
  capture: Handler;
  review: Handler;
  apply: Handler;
  cancelForm: Handler;
  cancel: Handler;
}

const ID_PATTERN = /^[1-9]\d{0,9}$/;
const PAGE_SIZE = 50;
const SMALL_LIMIT = 4 * 1024;
const CAPTURE_LIMIT = 32 * 1024;
const OPEN_FIELDS = Object.freeze(['_csrf', 'action', 'requestId', 'categoryId']);
const CAPTURE_FIELDS = Object.freeze(['_csrf', 'action', 'rows', ...Array.from({ length: PAGE_SIZE }, (_, slot) => ['itemId', 'quantity', 'unit'].map((part) => `lines.${slot}.${part}`)).flat()]);
/** Revisión: hasta 500 diferencias con su nota (DT-T4-1); cada nota, hasta 400 caracteres. */
const REVIEW_MAX_LINES = 500;
/** La API de aplicar admite el doble (`COUNT_APPLY_BODY_LIMIT`): lo que se acepta aquí, la API no lo rechaza. */
const REVIEW_LIMIT = 1024 * 1024;
const REVIEW_FIELD = /^lines\.(\d{1,3})\.(itemId|reason|note)$/;
const COUNT_MESSAGES = Object.freeze({
  created: 'Conteo abierto: captura lo que cuentes.',
  saved: 'Captura guardada.',
  applied: 'Conteo aplicado: las existencias ya reflejan lo contado.',
  cancelled: 'Conteo cancelado: no se movió ninguna existencia.',
} as const);

const pageOf = (raw: unknown): string => (typeof raw === 'string' && ID_PATTERN.test(raw) ? raw : '1');

export function createCountController({ config, api, views, logger }: { config: InventoryConfig; api: AdminApiClient; views: Views; logger: Logger }): CountController {
  const kit = createControllerKit({ config, api, views, logger });
  const { send, seeOther, failureReason, isUnavailable, readClosedForm, fieldErrors, idOf, credentials } = kit;
  const { notFound, inventorySession, apiFailure } = createInventoryAccess({ config, api, kit, views });
  const success = (key: unknown): SafeHtml[] => {
    const text = typeof key === 'string' && key in COUNT_MESSAGES ? COUNT_MESSAGES[key as keyof typeof COUNT_MESSAGES] : null;
    return text ? [views.notice({ tone: 'success', title: text })] : [];
  };
  const warning = (title: string, paragraphs: string[] = []) => views.notice({ tone: 'warning', urgent: true, title, paragraphs });
  /** 503 de la API: ocupada (con su mensaje) o caída. */
  function outage(result: AdminApiResult<unknown>): SafeHtml {
    if (!result.ok && result.kind === 'http' && result.error.code === 'INVENTORY_BUSY') return warning(result.error.message, ['No se guardó nada; vuelve a enviarlo.']);
    return views.notice(UNAVAILABLE);
  }
  /** 409 `COUNT_CLOSED`: el conteo ya está aplicado o cancelado; se vuelve a su detalle con el aviso. */
  async function closedNotice(ctx: Ctx, auth: Session, id: number, message: string): Promise<void> {
    const detail = await api.getInventoryCount(credentials(auth), id);
    if (!detail.ok) return apiFailure(ctx, detail, auth, countPath(id), 'inventory-counts');
    send(ctx, 409, views.inventoryCount({ context: auth, data: detail.data, notices: [warning(message, ['No se guardó nada.'])] }));
  }

  /** Id de la ruta (404 si no tiene forma de id). */
  function routeId(ctx: Ctx, auth: Session): number | null {
    const id = idOf(ctx);
    if (id === null) notFound(ctx, auth, 'inventory-counts');
    return id;
  }

  return Object.freeze<CountController>({
    async list(ctx) {
      const auth = await inventorySession(ctx, COUNTS_PATH);
      if (!auth) return;
      const result = await api.listInventoryCounts(credentials(auth), pageOf(ctx.query.pagina));
      if (!result.ok) return apiFailure(ctx, result, auth, COUNTS_PATH, 'inventory-counts');
      send(ctx, 200, views.inventoryCounts({ context: auth, data: result.data, notices: success(ctx.query.ok) }));
    },

    async newCount(ctx) {
      const auth = await inventorySession(ctx, NEW_COUNT_PATH);
      if (!auth) return;
      const categories = await api.listInventoryCategories(credentials(auth));
      send(ctx, 200, views.inventoryCountOpen({ context: auth, categories: categories.ok ? categories.data.categories.filter((category) => category.active) : null, categoryId: queryText(ctx.query.categoria), requestId: newRequestId() }));
    },

    async open(ctx) {
      const fields = await readClosedForm(ctx, OPEN_FIELDS, SMALL_LIMIT);
      const categoryId = fields.get('categoryId') ?? '';
      const sentId = fields.get('requestId') ?? '';
      const requestId = IDEMPOTENCY_KEY_PATTERN.test(sentId) ? sentId : newRequestId();
      const auth = await inventorySession(ctx, NEW_COUNT_PATH);
      if (!auth) return;
      const form = async (status: number, extra: { errors?: Record<string, string>; notices?: SafeHtml[] }) => {
        const categories = await api.listInventoryCategories(credentials(auth));
        send(ctx, status, views.inventoryCountOpen({ context: auth, categories: categories.ok ? categories.data.categories.filter((category) => category.active) : null, categoryId, requestId, ...extra }));
      };
      if (categoryId !== '' && !ID_PATTERN.test(categoryId)) return form(422, { errors: { categoryId: 'Elige una categoría de la lista.' } });
      const result = await api.openInventoryCount(credentials(auth, fields), { categoryId: categoryId === '' ? null : Number(categoryId) }, requestId);
      if (result.ok) {
        logger.info('inventory_count_form_opened', { countId: result.data.count.id });
        return seeOther(ctx, `${countCapturePath(result.data.count.id)}?ok=created`);
      }
      const errors = fieldErrors(result);
      if (errors) return form(422, { errors });
      if (httpFailure(result, 409)) {
        logger.info('inventory_count_rejected', { code: result.error.code });
        const openId = result.error.countId ?? null;
        return form(409, { notices: [views.notice({ tone: 'warning', urgent: true, title: result.error.message, links: openId ? [{ href: countPath(openId), label: `Ir al conteo abierto #${openId}` }] : [] })] });
      }
      if (isUnavailable(result)) {
        logger.warn('api_unavailable', { path: ctx.path, reason: failureReason(result) });
        return form(503, { notices: [outage(result)] });
      }
      return apiFailure(ctx, result, auth, NEW_COUNT_PATH, 'inventory-counts');
    },

    async show(ctx) {
      const auth = await inventorySession(ctx, COUNTS_PATH);
      if (!auth) return;
      const id = routeId(ctx, auth);
      if (id === null) return;
      const result = await api.getInventoryCount(credentials(auth), id);
      if (!result.ok) return apiFailure(ctx, result, auth, countPath(id), 'inventory-counts');
      send(ctx, 200, views.inventoryCount({ context: auth, data: result.data, notices: success(ctx.query.ok) }));
    },

    async sheet(ctx) {
      const auth = await inventorySession(ctx, COUNTS_PATH);
      if (!auth) return;
      const id = routeId(ctx, auth);
      if (id === null) return;
      const result = await api.inventoryCountSheet(credentials(auth), id, pageOf(ctx.query.pagina));
      if (!result.ok) return apiFailure(ctx, result, auth, countCapturePath(id), 'inventory-counts');
      // Un conteo cerrado ya no se captura: su detalle.
      if (result.data.count.status !== 'abierto') return seeOther(ctx, countPath(id));
      send(ctx, 200, views.inventoryCountCapture({ context: auth, data: result.data, notices: success(ctx.query.ok) }));
    },

    async capture(ctx) {
      const fields = await readClosedForm(ctx, CAPTURE_FIELDS, CAPTURE_LIMIT);
      const action = fields.get('action') ?? '';
      if (action !== 'save' && action !== 'next' && action !== 'review') ctx.throw(400, 'El formulario tiene valores imposibles.', { code: 'INVALID_FORM' });
      const auth = await inventorySession(ctx, COUNTS_PATH);
      if (!auth) return;
      const id = routeId(ctx, auth);
      if (id === null) return;
      const page = pageOf(ctx.query.pagina);
      const rowCount = Math.min(PAGE_SIZE, Number(ID_PATTERN.test(fields.get('rows') ?? '') ? fields.get('rows') : 0));
      const values: CaptureRowValues[] = Array.from({ length: rowCount }, (_, slot) => ({
        itemId: fields.get(`lines.${slot}.itemId`) ?? '',
        quantity: fields.get(`lines.${slot}.quantity`) ?? '',
        unit: fields.get(`lines.${slot}.unit`) ?? '',
      }));
      const repaint = async (status: number, extra: { errors?: Record<string, string>; notices?: SafeHtml[] }) => {
        const sheet = await api.inventoryCountSheet(credentials(auth), id, page);
        if (!sheet.ok) return apiFailure(ctx, sheet, auth, countCapturePath(id), 'inventory-counts');
        send(ctx, status, views.inventoryCountCapture({ context: auth, data: sheet.data, values, ...extra }));
      };
      const result = await api.captureInventoryCount(credentials(auth, fields), id, {
        // 0: fila sin artículo (formulario alterado); la API la rechaza en su línea.
        lines: values.map((row) => ({ itemId: ID_PATTERN.test(row.itemId) ? Number(row.itemId) : 0, quantity: row.quantity.trim(), unit: row.unit })),
      });
      if (result.ok) {
        logger.info('inventory_count_form_captured', { countId: id, rows: values.length });
        if (action === 'review') return seeOther(ctx, countReviewPath(id));
        const next = action === 'next' ? Number(page) + 1 : Number(page);
        return seeOther(ctx, `${countCapturePath(id)}?pagina=${next}&ok=saved`);
      }
      const errors = fieldErrors(result);
      if (errors) return repaint(422, { errors });
      if (httpFailure(result, 409)) {
        logger.info('inventory_count_rejected', { code: result.error.code });
        return closedNotice(ctx, auth, id, result.error.message);
      }
      if (isUnavailable(result)) {
        logger.warn('api_unavailable', { path: ctx.path, reason: failureReason(result) });
        // Sin la hoja no se puede volver a pintar lo escrito: aviso de servicio no disponible.
        const sheet: AdminApiResult<InventoryCountSheetResponse> = await api.inventoryCountSheet(credentials(auth), id, page);
        if (sheet.ok) return send(ctx, 503, views.inventoryCountCapture({ context: auth, data: sheet.data, values, notices: [outage(result)] }));
      }
      return apiFailure(ctx, result, auth, countCapturePath(id), 'inventory-counts');
    },

    async review(ctx) {
      const auth = await inventorySession(ctx, COUNTS_PATH);
      if (!auth) return;
      const id = routeId(ctx, auth);
      if (id === null) return;
      const result = await api.getInventoryCount(credentials(auth), id);
      if (!result.ok) return apiFailure(ctx, result, auth, countReviewPath(id), 'inventory-counts');
      if (result.data.count.status !== 'abierto') return seeOther(ctx, countPath(id));
      send(ctx, 200, views.inventoryCountReview({ context: auth, data: result.data }));
    },

    async apply(ctx) {
      assertSameOrigin(ctx, logger);
      // Hasta 500 diferencias con 3 campos cada una: más campos que el resto de formularios (DT-T4-1).
      const fields = await readFormBody(ctx, { limit: REVIEW_LIMIT, maxFields: REVIEW_MAX_LINES * 3 + 4 });
      for (const name of fields.keys()) {
        const line = REVIEW_FIELD.exec(name);
        if (!['_csrf', 'action', 'rows'].includes(name) && (!line || Number(line[1]) >= REVIEW_MAX_LINES)) ctx.throw(400, 'El formulario tiene campos desconocidos.', { code: 'INVALID_FORM' });
      }
      if ((fields.get('action') ?? '') !== 'apply') ctx.throw(400, 'El formulario tiene valores imposibles.', { code: 'INVALID_FORM' });
      const auth = await inventorySession(ctx, COUNTS_PATH);
      if (!auth) return;
      const id = routeId(ctx, auth);
      if (id === null) return;
      const rowCount = Math.min(REVIEW_MAX_LINES, Number(ID_PATTERN.test(fields.get('rows') ?? '') ? fields.get('rows') : 0));
      const lines = Array.from({ length: rowCount }, (_, slot) => ({ itemId: fields.get(`lines.${slot}.itemId`) ?? '', reason: fields.get(`lines.${slot}.reason`) ?? '', note: fields.get(`lines.${slot}.note`) ?? '' }));
      const values = new Map<number, ReviewRowValues>(lines.flatMap((line) => (ID_PATTERN.test(line.itemId) ? [[Number(line.itemId), { reason: line.reason, note: line.note }]] : [])));
      const repaint = async (status: number, extra: { errors?: Record<string, string>; notices?: SafeHtml[] }) => {
        const detail: AdminApiResult<InventoryCountDetailResponse> = await api.getInventoryCount(credentials(auth), id);
        if (!detail.ok) return apiFailure(ctx, detail, auth, countReviewPath(id), 'inventory-counts');
        send(ctx, status, views.inventoryCountReview({ context: auth, data: detail.data, values, ...extra }));
      };
      const result = await api.applyInventoryCount(credentials(auth, fields), id, {
        lines: lines.map((line) => ({ itemId: ID_PATTERN.test(line.itemId) ? Number(line.itemId) : 0, reason: line.reason, note: line.note.trim() === '' ? null : line.note })),
      });
      if (result.ok) {
        logger.info('inventory_count_form_applied', { countId: id, documentId: result.data.documentId, replayed: result.data.replayed });
        return seeOther(ctx, result.data.documentId === null ? `${countPath(id)}?ok=applied` : `${documentPath(result.data.documentId)}?ok=created`);
      }
      const errors = fieldErrors(result);
      if (errors) return repaint(422, { errors });
      // Defensa: si la API rechazara el tamaño, se conserva lo escrito con un aviso (nunca 503; DEF-003).
      if (!result.ok && result.kind === 'http' && result.status === 413) {
        logger.info('inventory_count_rejected', { code: 'PAYLOAD_TOO_LARGE' });
        return repaint(413, { notices: [warning('La revisión es demasiado grande para enviarla.', ['No se aplicó nada. Acorta las notas y vuelve a aplicar.'])] });
      }
      if (httpFailure(result, 409)) {
        logger.info('inventory_count_rejected', { code: result.error.code });
        return closedNotice(ctx, auth, id, result.error.message);
      }
      if (isUnavailable(result)) {
        logger.warn('api_unavailable', { path: ctx.path, reason: failureReason(result) });
        return repaint(503, { notices: [outage(result)] });
      }
      return apiFailure(ctx, result, auth, countReviewPath(id), 'inventory-counts');
    },

    async cancelForm(ctx) {
      const auth = await inventorySession(ctx, COUNTS_PATH);
      if (!auth) return;
      const id = routeId(ctx, auth);
      if (id === null) return;
      const result = await api.getInventoryCount(credentials(auth), id);
      if (!result.ok) return apiFailure(ctx, result, auth, countPath(id), 'inventory-counts');
      if (result.data.count.status !== 'abierto') return seeOther(ctx, countPath(id));
      send(ctx, 200, views.inventoryCountCancel({ context: auth, count: result.data.count }));
    },

    async cancel(ctx) {
      const fields = await readClosedForm(ctx, ['_csrf', 'action'], SMALL_LIMIT);
      if ((fields.get('action') ?? '') !== 'cancel') ctx.throw(400, 'El formulario tiene valores imposibles.', { code: 'INVALID_FORM' });
      const auth = await inventorySession(ctx, COUNTS_PATH);
      if (!auth) return;
      const id = routeId(ctx, auth);
      if (id === null) return;
      const result = await api.cancelInventoryCount(credentials(auth, fields), id);
      if (result.ok) {
        logger.info('inventory_count_form_cancelled', { countId: id });
        return seeOther(ctx, `${countPath(id)}?ok=cancelled`);
      }
      if (httpFailure(result, 409)) {
        logger.info('inventory_count_rejected', { code: result.error.code });
        return closedNotice(ctx, auth, id, result.error.message);
      }
      if (isUnavailable(result)) {
        logger.warn('api_unavailable', { path: ctx.path, reason: failureReason(result) });
        const detail = await api.getInventoryCount(credentials(auth), id);
        if (detail.ok) return send(ctx, 503, views.inventoryCountCancel({ context: auth, count: detail.data.count, notices: [outage(result)] }));
      }
      return apiFailure(ctx, result, auth, countPath(id), 'inventory-counts');
    },
  });
}
