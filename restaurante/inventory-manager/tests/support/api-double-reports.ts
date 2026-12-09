import type { Context } from 'koa';

import type { ConsumptionReportResponse, CostSheetDetailResponse, CostSheetListResponse, KardexReportResponse, WasteReportResponse, PriceHistoryResponse, PurchaseReportResponse, ReportOptionsResponse, ValuationReportResponse } from '@restaurante/contracts';

/**
 * Doble de los reportes de `/api/v1/admin/inventario/reportes` (REQ-F-053) para las pruebas de las pantallas.
 * Los cálculos reales (rangos, valorización, variaciones) están en core y se prueban en api/tests. El doble
 * responde lo que la prueba deje en `responses`, registra la query de cada petición y valida solo lo mínimo
 * para la interfaz: `desde`, `hasta` y `fecha` con formato `AAAA-MM-DD` (422 en su campo) y un artículo de
 * precios que no esté en `options.items` (404). Cocina nunca llega aquí (403 en `api-double-inventory.ts`).
 */

export interface ReportDouble {
  options: ReportOptionsResponse;
  responses: {
    kardex: KardexReportResponse;
    valuation: ValuationReportResponse;
    purchases: PurchaseReportResponse;
    prices: Omit<PriceHistoryResponse, 'item'>;
    waste: WasteReportResponse;
    consumption: ConsumptionReportResponse;
    costSheets: CostSheetListResponse;
    /** Escandallo por id de artículo; sin entrada, 404. */
    costSheet: Map<number, CostSheetDetailResponse>;
  };
  /** Ruta y query de cada petición, en orden. */
  queries: { path: string; query: Record<string, string> }[];
  /** La próxima petición de un reporte (no de las opciones) responde 503 `DATABASE_UNAVAILABLE`. */
  unavailableNext: boolean;
  /** Las opciones de los filtros responden 503 (el reporte sí responde; REQ-F-055, R-2). */
  optionsUnavailable: boolean;
}

const RANGE = { from: '2026-12-01', to: '2026-12-03' };
const PAGE = { number: 1, size: 50, total: 0 };
const DAY = /^\d{4}-\d{2}-\d{2}$/;
const AMOUNT = { quantity: '0.000', value: '0.00', noCostLines: 0 };

export const createReportDouble = (): ReportDouble => ({
  options: { items: [], categories: [], suppliers: [], authors: [], today: RANGE.to },
  responses: {
    kardex: { range: RANGE, lines: [], page: PAGE, balance: null },
    valuation: { date: null, today: RANGE.to, entries: [], byCategory: [], byType: [], totals: { positiveValue: '0.00', negativeValue: '0.00', noCostCount: 0 }, page: PAGE },
    purchases: { range: RANGE, rows: [], page: PAGE },
    prices: { range: RANGE, entries: [] },
    waste: { range: RANGE, rows: [], byReason: [], byItem: [], total: { value: '0.00', noCostLines: 0 } },
    consumption: { range: RANGE, rows: [], totals: { production: AMOUNT, waste: AMOUNT, internalUse: AMOUNT, sale: AMOUNT, differences: AMOUNT, total: AMOUNT } },
    costSheets: { date: null, type: 'compuesto', entries: [], page: PAGE },
    costSheet: new Map(),
  },
  queries: [],
  unavailableNext: false,
  optionsUnavailable: false,
});

export const isReportPath = (path: string): boolean => path.startsWith('/reportes/');

function fail(ctx: Context, status: number, code: string, message: string, more: Record<string, unknown> = {}): void {
  ctx.status = status;
  ctx.body = { error: { code, message, ...more } };
}

export function handleReports(ctx: Context, double: ReportDouble, path: string): void {
  if (ctx.method !== 'GET') return fail(ctx, 405, 'METHOD_NOT_ALLOWED', 'Método no permitido.');
  const query = Object.fromEntries(Object.entries(ctx.query).map(([key, value]) => [key, String(value)]));
  double.queries.push({ path, query });
  if (path === '/reportes/opciones') {
    if (double.optionsUnavailable) return fail(ctx, 503, 'DATABASE_UNAVAILABLE', 'El servicio no está disponible.');
    ctx.body = double.options;
    return;
  }
  if (double.unavailableNext) {
    double.unavailableNext = false;
    return fail(ctx, 503, 'DATABASE_UNAVAILABLE', 'El servicio no está disponible.');
  }
  const fields: Record<string, string> = {};
  for (const key of ['desde', 'hasta', 'fecha']) if (query[key] !== undefined && !DAY.test(query[key])) fields[key] = 'Escribe una fecha válida.';
  if (Object.keys(fields).length > 0) return fail(ctx, 422, 'VALIDATION_FAILED', 'Los filtros no son válidos.', { fields });
  if (path === '/reportes/kardex') ctx.body = double.responses.kardex;
  else if (path === '/reportes/valorizacion') ctx.body = double.responses.valuation;
  else if (path === '/reportes/compras') ctx.body = double.responses.purchases;
  else if (path === '/reportes/mermas') ctx.body = double.responses.waste;
  else if (path === '/reportes/consumo') ctx.body = double.responses.consumption;
  else if (path === '/reportes/escandallos') ctx.body = double.responses.costSheets;
  else if (path.startsWith('/reportes/escandallos/')) {
    const sheet = double.responses.costSheet.get(Number(path.slice('/reportes/escandallos/'.length)));
    if (!sheet) return fail(ctx, 404, 'ITEM_NOT_FOUND', 'Artículo no encontrado.');
    ctx.body = sheet;
  }
  else {
    const match = /^\/reportes\/precios\/(\d+)$/.exec(path);
    const item = match ? double.options.items.find((candidate) => candidate.id === Number(match[1])) : undefined;
    if (!item) return fail(ctx, 404, 'ITEM_NOT_FOUND', 'Artículo no encontrado.');
    ctx.body = { item, ...double.responses.prices };
  }
}
