import { IDEMPOTENCY_KEY_PATTERN, type AdminApiClient, type AdminApiResult, type ProductionPreviewRequest } from '@restaurante/contracts';
import type { Logger, SafeHtml } from '@restaurante/web';

import type { InventoryConfig } from '../config.ts';
import type { Views } from '../views/index.ts';
import { documentPath, PRODUCTION_PATH, DOCUMENTS_PATH } from '../views/inventory-kardex.ts';
import type { ProductionFormValues, ProductionItemOption, ProductionPreview } from '../views/inventory-production.ts';
import { createControllerKit, type Ctx, type Session } from './common.ts';
import { UNAVAILABLE, createInventoryAccess, httpFailure, newRequestId } from './inventory-common.ts';

/**
 * Lote de producción en el admin (REQ-F-052, RF-T4-1, D-SF-1 y D-SF-2): administradores, gerentes y Cocina.
 *
 *   GET  /inventario/documentos/nuevo/lote  -> paso 1 (formulario)
 *   POST /inventario/documentos/nuevo/lote  -> `action=preview` (paso 2: vista previa de la API, no escribe),
 *                                              `action=edit` (vuelve al paso 1 con lo escrito) o
 *                                              `action=save` (registra con la versión revisada; 303 al documento)
 *
 * La API decide cada regla: 422 por campo, 409 sin receta vigente, receta cambiada (se vuelve a revisar con la
 * vigente) o costo incompleto sin confirmar (la confirmación se pide en su campo). El `requestId` del
 * formulario viaja oculto en los dos pasos: un reenvío no duplica el lote (CA-23). Con la API caída, 503 con
 * lo escrito. Los logs solo llevan la ruta, ids y códigos: nunca nombres, cantidades ni costos.
 */

type Handler = (ctx: Ctx) => Promise<void>;

export interface ProductionController {
  newProduction: Handler;
  submit: Handler;
}

const FIELDS = Object.freeze(['_csrf', 'action', 'requestId', 'today', 'item', 'recipeVersionId', 'batches', 'actualQuantity', 'occurredOn', 'note', 'confirmIncompleteCost']);
const FORM_LIMIT = 8 * 1024;
const ID_PATTERN = /^[1-9]\d{0,9}$/;
const DAY_PATTERN = /^\d{4}-\d{2}-\d{2}$/;
/** Campos de la API -> campos del formulario. */
const API_FIELDS: Readonly<Record<string, string>> = Object.freeze({ itemId: 'item', recipeVersionId: 'item' });

const requestIdOf = (raw: string | undefined): string => (raw && IDEMPOTENCY_KEY_PATTERN.test(raw) ? raw : newRequestId());
const renamed = (errors: Record<string, string>): Record<string, string> => Object.fromEntries(Object.entries(errors).map(([key, message]) => [API_FIELDS[key] ?? key, message]));

export function createProductionController({ config, api, views, logger }: { config: InventoryConfig; api: AdminApiClient; views: Views; logger: Logger }): ProductionController {
  const kit = createControllerKit({ config, api, views, logger });
  const { send, seeOther, failureReason, isUnavailable, readClosedForm, fieldErrors, credentials } = kit;
  const { readSession, apiFailure } = createInventoryAccess({ config, api, kit, views });
  const warning = (title: string, paragraphs: string[] = []) => views.notice({ tone: 'warning', urgent: true, title, paragraphs });

  /** Intermedios activos con existencias (las opciones de los formularios) y «hoy»; null si la API no responde. */
  async function options(auth: Session): Promise<{ items: ProductionItemOption[]; today: string } | null> {
    const result = await api.kardexOptions(credentials(auth));
    if (!result.ok) return null;
    return { items: result.data.items.filter((item) => item.type === 'intermedio').map(({ id, name, baseUnit }) => ({ id, name, baseUnit })), today: result.data.today };
  }

  const requestOf = (values: ProductionFormValues): ProductionPreviewRequest => ({
    // 0: sin Intermedio elegido; la API lo rechaza en su campo.
    itemId: ID_PATTERN.test(values.item) ? Number(values.item) : 0,
    batches: values.batches.trim(),
    actualQuantity: values.actualQuantity.trim(),
    occurredOn: values.occurredOn.trim(),
    note: values.note.trim() === '' ? null : values.note,
  });

  /** 503 con lo escrito: API caída u ocupada (503 `INVENTORY_BUSY`, con su mensaje). */
  function outageNotice(result: AdminApiResult<unknown>): SafeHtml {
    if (!result.ok && result.kind === 'http' && result.error.code === 'INVENTORY_BUSY') return warning(result.error.message, ['Lo que escribiste sigue en el formulario; vuelve a enviarlo.']);
    return views.notice(UNAVAILABLE);
  }

  return Object.freeze<ProductionController>({
    async newProduction(ctx) {
      const auth = await readSession(ctx, PRODUCTION_PATH);
      if (!auth) return;
      const data = await options(auth);
      if (!data) return send(ctx, 503, views.message({ title: 'Servicio no disponible', notice: UNAVAILABLE, context: auth, section: 'inventory-documents', backHref: DOCUMENTS_PATH, backLabel: 'Volver a documentos' }));
      const values = { item: '', batches: '', actualQuantity: '', occurredOn: data.today, note: '' };
      send(ctx, 200, views.inventoryProductionForm({ context: auth, csrfToken: auth.csrfToken, values, requestId: newRequestId(), items: data.items, today: data.today }));
    },

    async submit(ctx) {
      const fields = await readClosedForm(ctx, FIELDS, FORM_LIMIT);
      const action = fields.get('action') ?? '';
      if (action !== 'preview' && action !== 'save' && action !== 'edit') ctx.throw(400, 'El formulario tiene valores imposibles.', { code: 'INVALID_FORM' });
      const values: ProductionFormValues = {
        item: fields.get('item') ?? '',
        batches: fields.get('batches') ?? '',
        actualQuantity: fields.get('actualQuantity') ?? '',
        occurredOn: fields.get('occurredOn') ?? '',
        note: fields.get('note') ?? '',
      };
      const requestId = requestIdOf(fields.get('requestId'));
      const sentToday = DAY_PATTERN.test(fields.get('today') ?? '') ? (fields.get('today') ?? '') : '';
      const csrf = fields.get('_csrf') ?? '';
      const auth = await readSession(ctx, PRODUCTION_PATH, () => {
        send(ctx, 503, views.inventoryProductionForm({ context: null, csrfToken: csrf, values, requestId, items: null, today: sentToday, notices: [views.notice(UNAVAILABLE)] }));
        return true;
      });
      if (!auth) return;

      const form = async (status: number, extra: { errors?: Record<string, string>; notices?: SafeHtml[] } = {}) => {
        const data = await options(auth);
        send(ctx, status, views.inventoryProductionForm({ context: auth, csrfToken: auth.csrfToken, values, requestId, items: data?.items ?? null, today: data?.today ?? sentToday, ...extra }));
      };
      const previewPage = (status: number, preview: ProductionPreview, extra: { errors?: Record<string, string>; notices?: SafeHtml[] } = {}) =>
        send(ctx, status, views.inventoryProductionPreview({ context: auth, csrfToken: auth.csrfToken, values, requestId, today: sentToday, preview, ...extra }));

      /** Vista previa de la API: paso 2, o el paso 1 con el motivo si no se puede revisar. */
      async function review(status: number, extra: { errors?: Record<string, string>; notices?: SafeHtml[] } = {}): Promise<void> {
        const result = await api.previewProduction(credentials(auth as Session, fields), requestOf(values));
        if (result.ok) return previewPage(status, result.data, extra);
        const errors = fieldErrors(result);
        if (errors) return form(422, { errors: renamed(errors) });
        if (httpFailure(result, 409)) {
          logger.info('inventory_production_rejected', { code: result.error.code });
          return form(409, { errors: { item: result.error.message } });
        }
        if (isUnavailable(result)) {
          logger.warn('api_unavailable', { path: ctx.path, reason: failureReason(result) });
          return form(503, { notices: [outageNotice(result)] });
        }
        return apiFailure(ctx, result, auth as Session, PRODUCTION_PATH, 'inventory-documents');
      }

      if (action === 'edit') return form(200);
      if (action === 'preview') return review(200);

      const versionId = fields.get('recipeVersionId') ?? '';
      const result = await api.createProduction(
        credentials(auth, fields),
        { ...requestOf(values), recipeVersionId: ID_PATTERN.test(versionId) ? Number(versionId) : 0, confirmIncompleteCost: fields.get('confirmIncompleteCost') === 'on' },
        requestId,
      );
      if (result.ok) {
        logger.info('inventory_document_form_saved', { documentId: result.data.document.id, type: 'produccion', replayed: result.data.replayed });
        return seeOther(ctx, `${documentPath(result.data.document.id)}?ok=created`);
      }
      const errors = fieldErrors(result);
      if (errors) return form(422, { errors: renamed(errors) });
      if (httpFailure(result, 409)) {
        logger.info('inventory_production_rejected', { code: result.error.code });
        if (result.error.code === 'INCOMPLETE_COST_UNCONFIRMED') return review(409, { errors: { confirmIncompleteCost: 'Marca la confirmación para registrar el lote con el costo incompleto, o corrige el lote.' } });
        if (result.error.code === 'RECIPE_VERSION_CHANGED') return review(409, { notices: [warning(result.error.message, ['No se registró nada. Esta es la vista previa con la receta vigente.'])] });
        return form(409, { errors: { item: result.error.message } });
      }
      if (isUnavailable(result)) {
        logger.warn('api_unavailable', { path: ctx.path, reason: failureReason(result) });
        return form(503, { notices: [outageNotice(result)] });
      }
      return apiFailure(ctx, result, auth, PRODUCTION_PATH, 'inventory-documents');
    },
  });
}
