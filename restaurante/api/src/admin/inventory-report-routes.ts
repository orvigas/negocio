import {
  INVENTORY_ERROR_CODES,
  consumptionReportResponseSchema,
  costSheetDetailResponseSchema,
  costSheetListResponseSchema,
  kardexReportResponseSchema,
  priceHistoryResponseSchema,
  purchaseReportResponseSchema,
  reportOptionsResponseSchema,
  valuationReportResponseSchema,
  wasteReportResponseSchema,
  type KardexDocument as KardexDocumentDto,
} from '@restaurante/contracts';
import {
  AMOUNT_SCALE,
  COST_SCALE,
  InventoryValidationError,
  ItemNotFoundError,
  TOTAL_SCALE,
  formatDecimal,
  movementTypeLabel,
  type InventoryItem,
  type KardexDocument,
  type RecipeCost,
  type RecipeVersion,
  type ReportAmount,
  type ReportRepository,
  type ValuationGroup,
} from '@restaurante/core/inventory';
import { toZonedIsoString, type Logger } from '@restaurante/core/shared';

import { ApiHttpError } from '../errors.ts';
import type { AdminAccess } from './access.ts';
import { routeId, type Handler, type RouteContext } from './inventory-shared.ts';
import { createResponder, validationFailed } from './responses.ts';

/**
 * Reportes del inventario en `/api/v1/admin/inventario/reportes` (REQ-F-053, T5), con las reglas de
 * `core/inventory` (report-repository.ts). Solo lectura (RN-T5-7) y solo administradores y gerentes
 * (permiso `manage`, RN-T5-10): Cocina y el editor reciben 403 sin datos.
 *
 *   GET /opciones                                                        -> artículos, categorías, proveedores, autores y hoy
 *   GET /kardex?desde=&hasta=&articulo=&categoria=&tipo=&usuario=&documento=&pagina= -> Kardex filtrable (fecha de registro)
 *   GET /valorizacion?fecha=&pagina=                                     -> actual (sin fecha u hoy) o al cierre de un día pasado
 *   GET /compras?desde=&hasta=&proveedor=&articulo=&pagina=              -> compras por fecha del hecho
 *   GET /precios/:id?desde=&hasta=                                       -> evolución del precio de compra del artículo
 *   GET /mermas?desde=&hasta=&articulo=&categoria=&motivo=&usuario=      -> mermas por motivo y artículo (fecha del hecho)
 *   GET /consumo?desde=&hasta=&categoria=                                -> consumo de los insumos clave por tipo (fecha del hecho)
 *   GET /escandallos?fecha=&tipo=&pagina=                                -> escandallos de hoy o al cierre de un día pasado
 *   GET /escandallos/:id?fecha=                                          -> escandallo de un artículo, por ingrediente
 *
 * Orden: sesión (401) -> permiso (403) -> id (404) -> filtros (422) -> datos (503 si la base no responde).
 * Los logs no llevan filtros, nombres, cantidades ni costos.
 */

export interface InventoryReportRoutes {
  options: Handler;
  kardex: Handler;
  valuation: Handler;
  purchases: Handler;
  prices: Handler;
  waste: Handler;
  consumption: Handler;
  costSheets: Handler;
  costSheet: Handler;
}

/** Claves de core -> parámetros de la query (los `fields` de un 422 usan los nombres de la query). */
const FILTER_FIELDS: Readonly<Record<string, string>> = Object.freeze({
  from: 'desde',
  to: 'hasta',
  itemId: 'articulo',
  categoryId: 'categoria',
  type: 'tipo',
  actorId: 'usuario',
  documentId: 'documento',
  supplierId: 'proveedor',
  date: 'fecha',
  reason: 'motivo',
  page: 'pagina',
});

const queryValue = (value: string | string[] | undefined): unknown => (value === undefined || value === '' ? undefined : value);
const renameFields = (fields: Record<string, string>): Record<string, string> => Object.fromEntries(Object.entries(fields).map(([key, message]) => [FILTER_FIELDS[key] ?? key, message]));
const quantity = (value: bigint): string => formatDecimal(value);
const cost = (value: bigint | null): string | null => (value === null ? null : formatDecimal(value, COST_SCALE));
const money = (value: bigint): string => formatDecimal(value, AMOUNT_SCALE);
const reportItem = (item: InventoryItem) => ({ id: item.id, name: item.name, kind: item.kind, type: item.type, baseUnit: item.baseUnit, active: item.active });
/** Valor de una celda: null si todas sus líneas son sin costo («Sin costo», nunca 0; RN-T5-5). */
const costMoney = (amount: { value: bigint; noCostLines: number; lines: number }): string | null => (amount.lines > 0 && amount.noCostLines === amount.lines ? null : money(amount.value));
const versionDto = (version: RecipeVersion) => ({ id: version.id, number: version.number, validFrom: version.validFrom.toISOString() });
const costDto = (version: RecipeVersion, recipe: RecipeCost) => ({
  yieldQuantity: quantity(version.yieldQuantity),
  total: cost(recipe.total),
  unitCost: cost(recipe.unitCost),
  missing: recipe.missing.map((entry) => ({ itemId: entry.itemId, name: entry.name, path: entry.path })),
});
/** Un ingrediente que ya no existe (los artículos no se borran): se muestra con un nombre genérico. */
const UNKNOWN_INGREDIENT = { name: '(artículo desconocido)', kind: 'simple', type: 'insumo', baseUnit: null, active: false } as const;
const amountDto = (amount: ReportAmount) => ({ quantity: quantity(amount.quantity), value: costMoney(amount), noCostLines: amount.noCostLines });
const groupDto = (group: ValuationGroup) => ({ ...group, positiveValue: money(group.positiveValue), negativeValue: money(group.negativeValue) });

export function createInventoryReportRoutes({ access, reports, timeZone, logger }: { access: AdminAccess; reports: ReportRepository; timeZone: string; logger: Logger }): InventoryReportRoutes {
  const { send } = createResponder(logger);
  const iso = (date: Date) => toZonedIsoString(date, timeZone);
  const itemNotFound = () => new ApiHttpError(404, INVENTORY_ERROR_CODES.ITEM_NOT_FOUND, 'Artículo no encontrado.');

  const documentDto = (document: KardexDocument, supplierName: string | null): KardexDocumentDto => ({
    id: document.id,
    type: document.type,
    typeLabel: movementTypeLabel(document.type),
    occurredOn: document.occurredOn,
    recordedAt: iso(document.recordedAt),
    supplier: document.supplierId === null || supplierName === null ? null : { id: document.supplierId, name: supplierName },
    reference: document.reference,
    costBasis: document.costBasis,
    reason: document.reason,
    note: document.note,
    totalCost: formatDecimal(document.totalCost, TOTAL_SCALE),
    reversesDocumentId: document.reversesDocumentId,
    reversedById: document.reversedById,
    sourceDocumentId: document.sourceDocumentId,
    author: document.actorName,
    costIncomplete: document.costIncomplete,
  });

  /** Sesión y permiso `manage` (401/403), y los errores de dominio: 422 por parámetro y 404 de artículo. */
  async function run(ctx: RouteContext, task: () => Promise<void>): Promise<void> {
    await access.inventory(ctx, { write: false });
    try {
      await task();
    } catch (err) {
      if (err instanceof InventoryValidationError) return validationFailed(ctx, renameFields(err.fields));
      if (err instanceof ItemNotFoundError) throw itemNotFound();
      throw err;
    }
  }

  return Object.freeze<InventoryReportRoutes>({
    async options(ctx) {
      await run(ctx, async () => {
        const options = await reports.options();
        send(ctx, reportOptionsResponseSchema, {
          items: options.items.map(reportItem),
          categories: options.categories.map(({ id, name, active }) => ({ id, name, active })),
          suppliers: options.suppliers.map(({ id, name, active }) => ({ id, name, active })),
          authors: options.authors,
          today: options.today,
        });
      });
    },

    async kardex(ctx) {
      const { desde, hasta, articulo, categoria, tipo, usuario, documento, pagina } = ctx.query;
      await run(ctx, async () => {
        const report = await reports.kardex({
          from: queryValue(desde),
          to: queryValue(hasta),
          itemId: queryValue(articulo),
          categoryId: queryValue(categoria),
          type: queryValue(tipo),
          actorId: queryValue(usuario),
          documentId: queryValue(documento),
          page: queryValue(pagina),
        });
        send(ctx, kardexReportResponseSchema, {
          range: report.range,
          lines: report.lines.map((line) => ({
            id: line.id,
            documentId: line.documentId,
            line: line.line,
            itemId: line.itemId,
            seq: line.seq,
            type: line.type,
            typeLabel: movementTypeLabel(line.type),
            quantity: quantity(line.quantity),
            enteredQuantity: quantity(line.enteredQuantity),
            enteredUnit: line.enteredUnit,
            balanceBefore: quantity(line.balanceBefore),
            balanceAfter: quantity(line.balanceAfter),
            unitCost: cost(line.unitCost),
            lineTotal: line.lineTotal === null ? null : formatDecimal(line.lineTotal, TOTAL_SCALE),
            avgCostBefore: cost(line.avgCostBefore),
            avgCostAfter: cost(line.avgCostAfter),
            sourceMovementId: line.sourceMovementId,
            recordedAt: iso(line.recordedAt),
            author: line.actorName,
            itemName: line.itemName,
            baseUnit: line.baseUnit,
            occurredOn: line.occurredOn,
            costIncomplete: line.costIncomplete,
          })),
          page: report.page,
          balance: report.balance === null ? null : { item: reportItem(report.balance.item), opening: quantity(report.balance.opening), closing: quantity(report.balance.closing) },
        });
      });
    },

    async valuation(ctx) {
      await run(ctx, async () => {
        const report = await reports.valuation({ date: queryValue(ctx.query.fecha), page: queryValue(ctx.query.pagina) });
        send(ctx, valuationReportResponseSchema, {
          date: report.date,
          today: report.today,
          entries: report.entries.map((entry) => ({
            item: reportItem(entry.item),
            categoryName: entry.categoryName,
            quantity: quantity(entry.quantity),
            avgCost: cost(entry.avgCost),
            value: entry.value === null ? null : money(entry.value),
            negative: entry.negative,
            noCost: entry.noCost,
          })),
          byCategory: report.byCategory.map(groupDto),
          byType: report.byType.map(groupDto),
          totals: { positiveValue: money(report.totals.positiveValue), negativeValue: money(report.totals.negativeValue), noCostCount: report.totals.noCostCount },
          page: report.page,
        });
      });
    },

    async purchases(ctx) {
      const { desde, hasta, proveedor, articulo, pagina } = ctx.query;
      await run(ctx, async () => {
        const report = await reports.purchases({ from: queryValue(desde), to: queryValue(hasta), supplierId: queryValue(proveedor), itemId: queryValue(articulo), page: queryValue(pagina) });
        send(ctx, purchaseReportResponseSchema, {
          range: report.range,
          rows: report.rows.map((row) => ({ document: documentDto(row.document, row.supplierName), amount: money(row.amount), reversed: row.reversed })),
          page: report.page,
        });
      });
    },

    async prices(ctx) {
      await run(ctx, async () => {
        const id = routeId(ctx, itemNotFound);
        const report = await reports.priceHistory(id, { from: queryValue(ctx.query.desde), to: queryValue(ctx.query.hasta) });
        send(ctx, priceHistoryResponseSchema, {
          item: reportItem(report.item),
          range: report.range,
          entries: report.entries.map((entry) => ({
            documentId: entry.documentId,
            occurredOn: entry.occurredOn,
            supplier: entry.supplierName,
            quantity: quantity(entry.quantity),
            unitCost: cost(entry.unitCost),
            reversed: entry.reversed,
            variation: entry.variation === null ? null : { amount: formatDecimal(entry.variation.amount, COST_SCALE), percent: entry.variation.percent === null ? null : money(entry.variation.percent) },
          })),
        });
      });
    },

    async waste(ctx) {
      const { desde, hasta, articulo, categoria, motivo, usuario } = ctx.query;
      await run(ctx, async () => {
        const report = await reports.waste({ from: queryValue(desde), to: queryValue(hasta), itemId: queryValue(articulo), categoryId: queryValue(categoria), reason: queryValue(motivo), actorId: queryValue(usuario) });
        send(ctx, wasteReportResponseSchema, {
          range: report.range,
          rows: report.rows.map((row) => ({ reason: row.reason, item: reportItem(row.item), ...amountDto(row) })),
          byReason: report.byReason.map((group) => ({ reason: group.reason, count: group.count, value: costMoney(group), noCostLines: group.noCostLines })),
          byItem: report.byItem.map((entry) => ({ item: reportItem(entry.item), value: costMoney(entry), noCostLines: entry.noCostLines })),
          total: { value: costMoney(report.total), noCostLines: report.total.noCostLines },
        });
      });
    },

    async consumption(ctx) {
      const { desde, hasta, categoria } = ctx.query;
      await run(ctx, async () => {
        const report = await reports.consumption({ from: queryValue(desde), to: queryValue(hasta), categoryId: queryValue(categoria) });
        send(ctx, consumptionReportResponseSchema, {
          range: report.range,
          rows: report.rows.map((row) => ({
            item: { ...reportItem(row.item), inventoriable: row.item.inventoriable },
            production: amountDto(row.production),
            waste: amountDto(row.waste),
            internalUse: amountDto(row.internalUse),
            differences: amountDto(row.differences),
            sale: amountDto(row.sale),
            total: amountDto(row.total),
          })),
          totals: {
            production: amountDto(report.totals.production),
            waste: amountDto(report.totals.waste),
            internalUse: amountDto(report.totals.internalUse),
            sale: amountDto(report.totals.sale),
            differences: amountDto(report.totals.differences),
            total: amountDto(report.totals.total),
          },
        });
      });
    },

    async costSheets(ctx) {
      await run(ctx, async () => {
        const report = await reports.costSheets({ date: queryValue(ctx.query.fecha), type: queryValue(ctx.query.tipo), page: queryValue(ctx.query.pagina) });
        send(ctx, costSheetListResponseSchema, {
          date: report.date,
          type: report.type,
          entries: report.entries.map((entry) => ({ item: reportItem(entry.item), version: versionDto(entry.version), ...costDto(entry.version, entry.cost) })),
          page: report.page,
        });
      });
    },

    async costSheet(ctx) {
      await run(ctx, async () => {
        const id = routeId(ctx, itemNotFound);
        const report = await reports.costSheet(id, { date: queryValue(ctx.query.fecha) });
        const ingredients = new Map(report.ingredients.map((item) => [item.id, item]));
        send(ctx, costSheetDetailResponseSchema, {
          date: report.date,
          item: reportItem(report.item),
          current:
            report.current === null
              ? null
              : {
                  version: versionDto(report.current.version),
                  ...costDto(report.current.version, report.current.cost),
                  lines: report.current.cost.lines.map((line) => {
                    const ingredient = ingredients.get(line.ingredientId);
                    return {
                      ingredient: ingredient ? reportItem(ingredient) : { id: line.ingredientId, ...UNKNOWN_INGREDIENT },
                      grossQuantity: quantity(line.grossBaseQuantity),
                      unitCost: cost(line.unitCost),
                      source: line.source,
                      cost: cost(line.cost),
                    };
                  }),
                },
        });
      });
    },
  });
}
