import type { AdminApiClient, AdminApiResult, ReportOptionsResponse } from '@restaurante/contracts';
import type { Logger } from '@restaurante/web';

import type { InventoryConfig } from '../config.ts';
import type { Views } from '../views/index.ts';
import { CONSUMPTION_REPORT_PATH, COST_SHEETS_PATH, KARDEX_REPORT_PATH, costSheetPath, PRICE_REPORT_PATH, PURCHASE_REPORT_PATH, REPORTS_PATH, VALUATION_REPORT_PATH, WASTE_REPORT_PATH } from '../views/inventory-reports.ts';
import { createControllerKit, type Ctx } from './common.ts';
import { createInventoryAccess, queryText } from './inventory-common.ts';

/**
 * Pantallas de los reportes del inventario (REQ-F-053, T5; PR 1, PR 2: mermas y consumo, y PR 3: escandallos), solo para administradores y gerentes
 * (RN-T5-10; Cocina y el editor reciben 403). Todas son GET de solo lectura: los filtros van en la URL,
 * así atrás y recargar los conservan. Sin sesión, al acceso volviendo a la misma pantalla con su query.
 * Un filtro inválido (422) se muestra en su campo y sin datos (CA-12); con la API caída, 503 (CA-17).
 * Nunca se registran filtros, nombres, cantidades ni costos.
 */

type Handler = (ctx: Ctx) => Promise<void>;

export interface ReportController {
  index: Handler;
  kardex: Handler;
  valuation: Handler;
  purchases: Handler;
  prices: Handler;
  waste: Handler;
  consumption: Handler;
  costSheets: Handler;
  costSheet: Handler;
}

export function createReportController({ config, api, views, logger }: { config: InventoryConfig; api: AdminApiClient; views: Views; logger: Logger }): ReportController {
  const kit = createControllerKit({ config, api, views, logger });
  const { send, fieldErrors, credentials, idOf, notFound } = kit;
  const { inventorySession, apiFailure } = createInventoryAccess({ config, api, kit, views });

  /** Opciones de los filtros; null si la API no respondió (el reporte decide la respuesta). */
  const optionsOf = (result: AdminApiResult<ReportOptionsResponse>): ReportOptionsResponse | null => (result.ok ? result.data : null);

  return Object.freeze<ReportController>({
    async index(ctx) {
      const auth = await inventorySession(ctx, REPORTS_PATH);
      if (!auth) return;
      send(ctx, 200, views.inventoryReports({ context: auth }));
    },

    async kardex(ctx) {
      const auth = await inventorySession(ctx, KARDEX_REPORT_PATH);
      if (!auth) return;
      const q = ctx.query;
      const filter = { desde: queryText(q.desde), hasta: queryText(q.hasta), articulo: queryText(q.articulo), categoria: queryText(q.categoria), tipo: queryText(q.tipo), usuario: queryText(q.usuario), documento: queryText(q.documento) };
      const [result, options] = await Promise.all([
        api.kardexReport(credentials(auth), { from: filter.desde, to: filter.hasta, itemId: filter.articulo, categoryId: filter.categoria, type: filter.tipo, actorId: filter.usuario, documentId: filter.documento, page: queryText(q.pagina) }),
        api.reportOptions(credentials(auth)),
      ]);
      if (result.ok) return send(ctx, 200, views.kardexReport({ context: auth, filter, options: optionsOf(options), data: result.data }));
      const errors = fieldErrors(result);
      if (errors) return send(ctx, 422, views.kardexReport({ context: auth, filter, options: optionsOf(options), data: null, errors }));
      return apiFailure(ctx, result, auth, KARDEX_REPORT_PATH, 'inventory-reports');
    },

    async valuation(ctx) {
      const auth = await inventorySession(ctx, VALUATION_REPORT_PATH);
      if (!auth) return;
      const fecha = queryText(ctx.query.fecha);
      const result = await api.valuationReport(credentials(auth), { date: fecha, page: queryText(ctx.query.pagina) });
      if (result.ok) return send(ctx, 200, views.valuationReport({ context: auth, fecha, today: result.data.today, data: result.data }));
      const errors = fieldErrors(result);
      if (errors) {
        const options = await api.reportOptions(credentials(auth));
        return send(ctx, 422, views.valuationReport({ context: auth, fecha, today: optionsOf(options)?.today ?? '', data: null, errors }));
      }
      return apiFailure(ctx, result, auth, VALUATION_REPORT_PATH, 'inventory-reports');
    },

    async purchases(ctx) {
      const auth = await inventorySession(ctx, PURCHASE_REPORT_PATH);
      if (!auth) return;
      const q = ctx.query;
      const filter = { desde: queryText(q.desde), hasta: queryText(q.hasta), proveedor: queryText(q.proveedor), articulo: queryText(q.articulo) };
      const [result, options] = await Promise.all([
        api.purchaseReport(credentials(auth), { from: filter.desde, to: filter.hasta, supplierId: filter.proveedor, itemId: filter.articulo, page: queryText(q.pagina) }),
        api.reportOptions(credentials(auth)),
      ]);
      if (result.ok) return send(ctx, 200, views.purchaseReport({ context: auth, filter, options: optionsOf(options), data: result.data }));
      const errors = fieldErrors(result);
      if (errors) return send(ctx, 422, views.purchaseReport({ context: auth, filter, options: optionsOf(options), data: null, errors }));
      return apiFailure(ctx, result, auth, PURCHASE_REPORT_PATH, 'inventory-reports');
    },

    /** Sin artículo elegido solo se muestra el formulario; un artículo que no es un id o no existe, error en su campo. */
    async prices(ctx) {
      const auth = await inventorySession(ctx, PRICE_REPORT_PATH);
      if (!auth) return;
      const q = ctx.query;
      const filter = { articulo: queryText(q.articulo), desde: queryText(q.desde), hasta: queryText(q.hasta) };
      const options = await api.reportOptions(credentials(auth));
      if (filter.articulo === '') {
        if (!options.ok) return apiFailure(ctx, options, auth, PRICE_REPORT_PATH, 'inventory-reports');
        return send(ctx, 200, views.priceReport({ context: auth, filter, options: options.data, data: null }));
      }
      const itemId = /^[1-9]\d{0,9}$/.test(filter.articulo) ? Number(filter.articulo) : null;
      const notFound = { articulo: 'Elige un artículo de la lista.' };
      if (itemId === null) return send(ctx, 422, views.priceReport({ context: auth, filter, options: optionsOf(options), data: null, errors: notFound }));
      const result = await api.priceHistory(credentials(auth), itemId, { from: filter.desde, to: filter.hasta });
      if (result.ok) return send(ctx, 200, views.priceReport({ context: auth, filter, options: optionsOf(options), data: result.data }));
      // CA-12: un artículo que no existe es un error en su campo (la API responde 404).
      if (!result.ok && result.kind === 'http' && result.status === 404) return send(ctx, 422, views.priceReport({ context: auth, filter, options: optionsOf(options), data: null, errors: notFound }));
      const errors = fieldErrors(result);
      if (errors) return send(ctx, 422, views.priceReport({ context: auth, filter, options: optionsOf(options), data: null, errors }));
      return apiFailure(ctx, result, auth, PRICE_REPORT_PATH, 'inventory-reports');
    },

    async waste(ctx) {
      const auth = await inventorySession(ctx, WASTE_REPORT_PATH);
      if (!auth) return;
      const q = ctx.query;
      const filter = { desde: queryText(q.desde), hasta: queryText(q.hasta), articulo: queryText(q.articulo), categoria: queryText(q.categoria), motivo: queryText(q.motivo), usuario: queryText(q.usuario) };
      const [result, options] = await Promise.all([
        api.wasteReport(credentials(auth), { from: filter.desde, to: filter.hasta, itemId: filter.articulo, categoryId: filter.categoria, reason: filter.motivo, actorId: filter.usuario }),
        api.reportOptions(credentials(auth)),
      ]);
      if (result.ok) return send(ctx, 200, views.wasteReport({ context: auth, filter, options: optionsOf(options), data: result.data }));
      const errors = fieldErrors(result);
      if (errors) return send(ctx, 422, views.wasteReport({ context: auth, filter, options: optionsOf(options), data: null, errors }));
      return apiFailure(ctx, result, auth, WASTE_REPORT_PATH, 'inventory-reports');
    },

    async consumption(ctx) {
      const auth = await inventorySession(ctx, CONSUMPTION_REPORT_PATH);
      if (!auth) return;
      const q = ctx.query;
      const filter = { desde: queryText(q.desde), hasta: queryText(q.hasta), categoria: queryText(q.categoria) };
      const [result, options] = await Promise.all([api.consumptionReport(credentials(auth), { from: filter.desde, to: filter.hasta, categoryId: filter.categoria }), api.reportOptions(credentials(auth))]);
      if (result.ok) return send(ctx, 200, views.consumptionReport({ context: auth, filter, options: optionsOf(options), data: result.data }));
      const errors = fieldErrors(result);
      if (errors) return send(ctx, 422, views.consumptionReport({ context: auth, filter, options: optionsOf(options), data: null, errors }));
      return apiFailure(ctx, result, auth, CONSUMPTION_REPORT_PATH, 'inventory-reports');
    },

    async costSheets(ctx) {
      const auth = await inventorySession(ctx, COST_SHEETS_PATH);
      if (!auth) return;
      const filter = { fecha: queryText(ctx.query.fecha), tipo: queryText(ctx.query.tipo) };
      const [result, options] = await Promise.all([api.costSheets(credentials(auth), { date: filter.fecha, type: filter.tipo, page: queryText(ctx.query.pagina) }), api.reportOptions(credentials(auth))]);
      const today = optionsOf(options)?.today ?? '';
      if (result.ok) return send(ctx, 200, views.costSheetList({ context: auth, filter, today, data: result.data }));
      const errors = fieldErrors(result);
      if (errors) return send(ctx, 422, views.costSheetList({ context: auth, filter, today, data: null, errors }));
      return apiFailure(ctx, result, auth, COST_SHEETS_PATH, 'inventory-reports');
    },

    async costSheet(ctx) {
      const itemId = idOf(ctx);
      const auth = await inventorySession(ctx, itemId === null ? COST_SHEETS_PATH : costSheetPath(itemId));
      if (!auth) return;
      if (itemId === null) return notFound(ctx, { context: auth, section: 'inventory-reports', backHref: COST_SHEETS_PATH, backLabel: 'Volver a los escandallos' });
      const fecha = queryText(ctx.query.fecha);
      const [result, options] = await Promise.all([api.costSheet(credentials(auth), itemId, { date: fecha }), api.reportOptions(credentials(auth))]);
      const today = optionsOf(options)?.today ?? '';
      if (result.ok) return send(ctx, 200, views.costSheetDetail({ context: auth, itemId, fecha, today, data: result.data }));
      if (result.kind === 'http' && result.status === 404) return notFound(ctx, { context: auth, section: 'inventory-reports', backHref: COST_SHEETS_PATH, backLabel: 'Volver a los escandallos' });
      const errors = fieldErrors(result);
      if (errors) return send(ctx, 422, views.costSheetDetail({ context: auth, itemId, fecha, today, data: null, errors }));
      return apiFailure(ctx, result, auth, costSheetPath(itemId), 'inventory-reports');
    },
  });
}
