import {
  INVENTORY_MOVEMENT_TYPES,
  INVENTORY_WASTE_REASONS,
  type ConsumptionReportResponse,
  type CostSheetDetailResponse,
  type CostSheetListResponse,
  type InventoryItemType,
  type KardexReportResponse,
  type PriceHistoryResponse,
  type PurchaseReportResponse,
  type ReportOptionsResponse,
  type ValuationGroup,
  type ValuationReportResponse,
  type ReportAmount,
  type WasteReportResponse,
} from '@restaurante/contracts';
import type { Renderer, SafeHtml } from '@restaurante/web';

import type { NoticeOptions, PageContext, PageOptions } from './index.ts';
import { TYPE_LABELS, itemPath } from './inventory.ts';
import { DATE_HELP, REORDER_PATH, dayText, documentPath, quantityWithUnit, signedMoney, unitCost } from './inventory-kardex.ts';
import { OUTFLOW_REASON_LABELS } from './inventory-documents.ts';
import { SOURCE_LABELS, money } from './inventory-recipes.ts';

/**
 * Reportes del inventario en el admin (REQ-F-053, T5; PR 1): índice, Kardex filtrable, valorización
 * (actual y al cierre de un día), compras y evolución de precios; PR 2: mermas y consumo de insumos clave; PR 3:
 * escandallos de hoy y al cierre de un día pasado.
 * Solo administradores y gerentes (RN-T5-10).
 * Formularios GET (los filtros van en la URL: atrás y recargar los conservan), tablas con `caption` y
 * encabezados `th`, estados con texto y sin JavaScript (CA-15). Bloque BEM propio `report-table` (OBS-25).
 * Cada reporte dice en su encabezado qué fecha usa (RN-T5-1).
 */

export const REPORTS_PATH = '/inventario/reportes';
export const KARDEX_REPORT_PATH = `${REPORTS_PATH}/kardex`;
export const VALUATION_REPORT_PATH = `${REPORTS_PATH}/valorizacion`;
export const PURCHASE_REPORT_PATH = `${REPORTS_PATH}/compras`;
export const PRICE_REPORT_PATH = `${REPORTS_PATH}/precios`;
export const WASTE_REPORT_PATH = `${REPORTS_PATH}/mermas`;
export const CONSUMPTION_REPORT_PATH = `${REPORTS_PATH}/consumo`;
export const COST_SHEETS_PATH = `${REPORTS_PATH}/escandallos`;
export const costSheetPath = (itemId: number): string => `${COST_SHEETS_PATH}/${itemId}`;

const MOVEMENT_LABELS: Readonly<Record<string, string>> = Object.freeze({
  saldo_inicial: 'Saldo inicial',
  compra: 'Compra',
  devolucion_proveedor: 'Devolución a proveedor',
  ajuste: 'Ajuste',
  reversion: 'Reversión',
  merma: 'Merma',
  consumo_interno: 'Consumo interno',
  produccion: 'Producción',
  conteo: 'Conteo',
  venta: 'Venta',
  devolucion_venta: 'Devolución de venta',
});
const COST_BASIS_LABELS: Readonly<Record<string, string>> = Object.freeze({ con_iva: 'Con IVA', sin_iva: 'Sin IVA' });

/** Variación de un costo con signo («-1.5000» -> «−$1.5000»; «2.0000» -> «+$2.0000»). */
function signedCost(text: string): string {
  const negative = text.startsWith('-');
  const body = unitCost(negative ? text.slice(1) : text);
  return `${negative ? '−' : text === '0.0000' ? '' : '+'}${body}`;
}

/** Porcentaje con signo («-12.50» -> «−12.50 %»). */
const signedPercent = (text: string): string => `${text.startsWith('-') ? '−' : text === '0.00' ? '' : '+'}${text.replace(/^-/, '')} %`;

export interface KardexReportFilterValues {
  desde: string;
  hasta: string;
  articulo: string;
  categoria: string;
  tipo: string;
  usuario: string;
  documento: string;
}

export interface PurchaseReportFilterValues {
  desde: string;
  hasta: string;
  proveedor: string;
  articulo: string;
}

export interface WasteReportFilterValues {
  desde: string;
  hasta: string;
  articulo: string;
  categoria: string;
  motivo: string;
  usuario: string;
}

export interface ConsumptionReportFilterValues {
  desde: string;
  hasta: string;
  categoria: string;
}

export interface PriceReportFilterValues {
  articulo: string;
  desde: string;
  hasta: string;
}

interface ReportViewHelpers {
  render: Renderer['render'];
  join: Renderer['join'];
  attrs: (entries: [string, string | number | boolean | undefined][]) => SafeHtml;
  page: (options: PageOptions) => SafeHtml;
  notice: (options: NoticeOptions) => SafeHtml;
  fieldId: (name: string) => string;
  displayDate: (iso: string | null) => string;
}

export function createReportViews({ render, join, attrs, page, notice, fieldId, displayDate }: ReportViewHelpers) {
  const none = () => join([]);
  const selected = (on: boolean) => (on ? render('partials/selected') : none());
  const option = (value: string, label: string, current: string) => render('partials/option', { value, label, selected: selected(value === current) });
  const dataRow = (term: string, value: string) => render('partials/inventory-data-row', { term, value });
  const actionLink = (href: string, label: string) => render('partials/action-link', { href, label });
  const cell = (text: string, align = '') => render('partials/report-cell', { text, align });
  const cellHtml = (content: SafeHtml, align = '') => render('partials/report-cell-html', { content, align });
  const headCell = (content: SafeHtml) => render('partials/report-cell-head', { content });
  const headText = (text: string) => headCell(render('partials/recipe-ingredient', { name: text, flag: none() }));
  const link = (href: string, text: string) => render('partials/recipe-link', { href, text });
  const row = (cells: SafeHtml[]) => render('partials/report-row', { cells: join(cells) });
  /** Igual que `row`, para usarlo donde una variable local se llama `row`. */
  const tableRow = row;
  const head = (labels: readonly (string | [string, string])[]) =>
    join(labels.map((entry) => (typeof entry === 'string' ? render('partials/report-th', { label: entry, align: '' }) : render('partials/report-th', { label: entry[0], align: entry[1] }))));
  const table = (captionId: string, caption: string, labels: readonly (string | [string, string])[], rows: SafeHtml[], foot: SafeHtml[] | null = null) =>
    render('partials/report-table', { captionId, caption, head: head(labels), rows: join(rows), foot: foot ? render('partials/report-foot', { cells: join(foot) }) : none() });
  const state = (text: string, modifier: 'negative' | 'no-cost' | 'reversed' | 'inactive') =>
    render('partials/kardex-state', { text, modifier, icon: modifier === 'negative' || modifier === 'reversed' ? '⚠' : '•', toneClass: modifier === 'negative' ? 'text-error' : 'text-maiz' });
  const reportPage = (title: string, context: PageContext, body: SafeHtml) => page({ title, context, section: 'inventory-reports', body });
  const RIGHT = 'text-right tabular-nums';

  function describe(name: string, help: string | null, error: string | undefined) {
    const id = fieldId(name);
    const describedBy = [help ? `${id}-help` : undefined, error ? `${id}-error` : undefined].filter(Boolean).join(' ');
    return {
      id,
      name,
      help: help ? render('partials/field-help', { id: `${id}-help`, text: help }) : none(),
      error: error ? render('partials/field-error', { id: `${id}-error`, message: error }) : none(),
      aria: [
        ['aria-invalid', error ? 'true' : undefined],
        ['aria-describedby', describedBy || undefined],
      ] as [string, string | undefined][],
    };
  }
  function input(name: string, label: string, value: string, error: string | undefined, help: string | null, extra: [string, string | number | boolean | undefined][]): SafeHtml {
    const field = describe(name, help, error);
    return render('partials/field-input', { ...field, label, optional: '', span: '', value, attrs: attrs([...extra, ...field.aria]) });
  }
  function select(name: string, label: string, options: SafeHtml[], error: string | undefined): SafeHtml {
    const field = describe(name, null, error);
    return render('partials/field-select', { ...field, label, span: '', attrs: attrs(field.aria), options: join(options) });
  }
  const dateInput = (name: string, label: string, value: string, error: string | undefined, today: string) => input(name, label, value, error, DATE_HELP, [['type', 'date'], ...(today ? ([['max', today]] as [string, string][]) : [])]);
  /** Valor de una celda de Mermas o Consumo: «Sin costo» si todas sus líneas carecen de costo, nunca $0.00 (RN-T5-5). */
  const costCell = (value: string | null) => (value === null ? cellHtml(state('Sin costo', 'no-cost'), 'text-right') : cell(signedMoney(value), RIGHT));
  /** «N líneas sin costo» junto a un importe (RN-T5-5); un valor sin ninguna línea con costo ya dice «Sin costo». */
  const noCostNote = (amount: { value: string | null; noCostLines: number }): SafeHtml[] =>
    amount.value !== null && amount.noCostLines > 0 ? [state(amount.noCostLines === 1 ? '1 línea sin costo' : `${amount.noCostLines} líneas sin costo`, 'no-cost')] : [];
  /** Celda de un total de Consumo: importe (o «Sin costo») y, si hay, sus líneas sin costo (DEF-004). */
  const totalCell = (amount: { value: string | null; noCostLines: number }) =>
    amount.value === null ? costCell(null) : cellHtml(join([render('partials/report-text', { text: signedMoney(amount.value) }), ...noCostNote(amount)]), RIGHT);
  /**
   * Sin las listas de los filtros (la API de opciones no respondió), un filtro aplicado sigue seleccionado con
   * una etiqueta genérica para no perderlo al reenviar el formulario (REQ-F-055, R-2). Solo ids con formato válido.
   */
  const chosen = (options: ReportOptionsResponse | null, current: string, label: string) => (options === null && /^[1-9]\d{0,9}$/.test(current) ? [option(current, label, current)] : []);
  const optionsNotice = (options: ReportOptionsResponse | null) =>
    options === null ? [notice({ tone: 'warning', title: 'No se pudieron cargar las listas de los filtros.', paragraphs: ['Los filtros aplicados se conservan. Para elegir otros, vuelve a cargar la página más tarde.'] })] : [];
  /** «Sin costo (falta 1)» o «Sin costo (faltan N)», como la lista de recetas. */
  const missingText = (count: number) => (count === 1 ? 'Sin costo (falta 1)' : `Sin costo (faltan ${count})`);
  const perUnit = (cost: string, unit: string | null) => `${unitCost(cost)}${unit ? ` por ${unit}` : ''}`;
  const categorySelect = (options: ReportOptionsResponse | null, current: string, error: string | undefined) =>
    select('categoria', 'Categoría', [option('', 'Todas', current), ...chosen(options, current, 'Categoría elegida'), ...(options?.categories ?? []).map((category) => option(String(category.id), category.active ? category.name : `${category.name} (inactiva)`, current))], error);
  const itemSelect = (options: ReportOptionsResponse | null, current: string, error: string | undefined, all: string) =>
    select('articulo', 'Artículo', [option('', all, current), ...chosen(options, current, 'Artículo elegido'), ...(options?.items ?? []).map((item) => option(String(item.id), item.active ? item.name : `${item.name} (inactivo)`, current))], error);
  const authorSelect = (options: ReportOptionsResponse | null, current: string, error: string | undefined) =>
    select('usuario', 'Usuario', [option('', 'Todos', current), ...chosen(options, current, 'Usuario elegido'), ...(options?.authors ?? []).map((author) => option(String(author.id), author.name, current))], error);

  /** Resumen y paginación (como las listas del inventario; OBS-12 c: una página fuera de rango ofrece la última). */
  function listing(info: { number: number; size: number; total: number }, nouns: [string, string], empty: string, rows: SafeHtml | null, hrefFor: (page: number) => string) {
    const pages = Math.max(1, Math.ceil(info.total / info.size));
    const outOfRange = info.total > 0 && info.number > pages;
    const pageLink = (number: number, label: string) => render('partials/inventory-page-link', { href: hrefFor(number), label });
    const summary = outOfRange ? '' : info.total === 1 ? `1 ${nouns[0]}.` : `${info.total} ${nouns[1]}.`;
    const results = outOfRange
      ? render('partials/empty', { text: `Esta página no existe: hay ${info.total === 1 ? `1 ${nouns[0]}` : `${info.total} ${nouns[1]}`} en ${pages === 1 ? '1 página' : `${pages} páginas`}.` })
      : (rows ?? render('partials/empty', { text: empty }));
    const pagination =
      pages > 1 || outOfRange
        ? render('partials/inventory-pagination', {
            text: outOfRange ? `La última página es la ${pages}.` : `Página ${info.number} de ${pages}`,
            links: outOfRange ? pageLink(pages, 'Ir a la última página') : join([...(info.number > 1 ? [pageLink(info.number - 1, 'Anterior')] : []), ...(info.number < pages ? [pageLink(info.number + 1, 'Siguiente')] : [])]),
          })
        : none();
    return { summary, results, pagination };
  }
  const queryHref = (path: string, values: Record<string, string>, pageNumber: number) => {
    const params = new URLSearchParams(Object.entries(values).filter(([, value]) => value !== ''));
    params.set('pagina', String(pageNumber));
    return `${path}?${params.toString()}`;
  };
  /** CA-12: un filtro inválido muestra el error en su campo y no muestra datos. */
  const filterNotice = (errors: Record<string, string>) => (Object.keys(errors).length > 0 ? [notice({ tone: 'error', title: 'Revisa los filtros: no se muestran datos.', paragraphs: Object.values(errors) })] : []);
  const backActions = () => join([actionLink(REPORTS_PATH, 'Todos los reportes')]);

  function listPage(
    context: PageContext,
    title: string,
    intro: string,
    action: string,
    filterLabel: string,
    filters: SafeHtml,
    errors: Record<string, string>,
    parts: { extra?: SafeHtml; summary?: string; results?: SafeHtml; pagination?: SafeHtml },
    notices: SafeHtml[] = [],
  ): SafeHtml {
    return reportPage(
      title,
      context,
      render('pages/inventory-list', {
        title,
        intro,
        actions: backActions(),
        notices: join([...filterNotice(errors), ...notices]),
        action,
        filterLabel,
        filters,
        extra: parts.extra ?? none(),
        summary: parts.summary ?? '',
        results: parts.results ?? none(),
        pagination: parts.pagination ?? none(),
      }),
    );
  }

  const valuationGroups = (id: string, caption: string, label: string, groups: readonly ValuationGroup[], totals: ValuationReportResponse['totals'], nameOf: (group: ValuationGroup) => string) =>
    table(
      id,
      caption,
      [label, ['Artículos', 'text-right'], ['Valor positivo', 'text-right'], ['Valor negativo', 'text-right'], ['Sin costo', 'text-right']],
      groups.map((group) => row([headText(nameOf(group)), cell(String(group.count), RIGHT), cell(signedMoney(group.positiveValue), RIGHT), cell(signedMoney(group.negativeValue), RIGHT), cell(String(group.noCostCount), RIGHT)])),
      [headText('Total'), cell(String(groups.reduce((sum, group) => sum + group.count, 0)), RIGHT), cell(signedMoney(totals.positiveValue), RIGHT), cell(signedMoney(totals.negativeValue), RIGHT), cell(String(totals.noCostCount), RIGHT)],
    );

  return {
    /** Índice «Reportes» (RF-T5-1): los reportes de T5 y «Por reordenar» de T4 (PV-T5-6). */
    inventoryReports({ context }: { context: PageContext }): SafeHtml {
      const items = [
        { href: KARDEX_REPORT_PATH, label: 'Kardex filtrable', text: 'Movimientos de un periodo por fecha de registro, con filtros por artículo, categoría, tipo, usuario y documento.' },
        { href: VALUATION_REPORT_PATH, label: 'Valorización', text: 'Valor del inventario hoy o al cierre de un día pasado, con subtotales por categoría y por tipo.' },
        { href: PURCHASE_REPORT_PATH, label: 'Compras', text: 'Compras de un periodo por fecha del hecho, con proveedor, criterio de IVA e importe.' },
        { href: PRICE_REPORT_PATH, label: 'Evolución de precios', text: 'Costo por unidad base de cada compra de un artículo y su variación frente a la anterior.' },
        { href: WASTE_REPORT_PATH, label: 'Mermas', text: 'Pérdidas de un periodo por fecha del hecho, por motivo y artículo, al costo de salida.' },
        { href: CONSUMPTION_REPORT_PATH, label: 'Consumo de insumos clave', text: 'Cuánto salió de cada insumo clave por producción, merma y consumo interno, con las diferencias aparte.' },
        { href: COST_SHEETS_PATH, label: 'Escandallos', text: 'Costo por porción de cada platillo con su receta, hoy o al cierre de un día pasado, por ingrediente.' },
        { href: REORDER_PATH, label: 'Por reordenar', text: 'Artículos en Crítico o por reordenar (stock crítico).' },
      ];
      return reportPage('Reportes', context, render('pages/inventory-reports', { intro: 'Consultas de solo lectura del inventario. Ningún reporte requiere ventas.', items: join(items.map((item) => render('partials/report-link-item', item))) }));
    },

    /** Kardex filtrable (RF-T5-2): en orden de registro; con un solo artículo, su existencia al inicio y al final. */
    kardexReport({ context, filter, options, data, errors = {} }: { context: PageContext; filter: KardexReportFilterValues; options: ReportOptionsResponse | null; data: KardexReportResponse | null; errors?: Record<string, string> }): SafeHtml {
      const today = options?.today ?? '';
      const filters = join([
        dateInput('desde', 'Desde (fecha de registro)', filter.desde || data?.range.from || '', errors.desde, today),
        dateInput('hasta', 'Hasta (fecha de registro)', filter.hasta || data?.range.to || '', errors.hasta, today),
        itemSelect(options, filter.articulo, errors.articulo, 'Todos'),
        categorySelect(options, filter.categoria, errors.categoria),
        select('tipo', 'Tipo de movimiento', [option('', 'Todos', filter.tipo), ...INVENTORY_MOVEMENT_TYPES.map((type) => option(type, MOVEMENT_LABELS[type] ?? type, filter.tipo))], errors.tipo),
        authorSelect(options, filter.usuario, errors.usuario),
        input('documento', 'Número de documento', filter.documento, errors.documento, null, [['inputmode', 'numeric'], ['autocomplete', 'off'], ['maxlength', 10]]),
      ]);
      const parts: { extra?: SafeHtml; summary?: string; results?: SafeHtml; pagination?: SafeHtml } = {};
      if (data) {
        const rows =
          data.lines.length > 0
            ? table(
                'kardex-report-caption',
                `Movimientos registrados del ${dayText(data.range.from)} al ${dayText(data.range.to)}, en orden de registro`,
                ['Registro', 'Fecha del hecho', 'Documento', 'Tipo', 'Artículo', ['Cantidad', 'text-right'], ['Existencia anterior', 'text-right'], ['Existencia nueva', 'text-right'], ['Costo unitario', 'text-right'], ['Importe', 'text-right'], 'Usuario'],
                data.lines.map((line) =>
                  row([
                    headText(displayDate(line.recordedAt)),
                    cell(dayText(line.occurredOn)),
                    cellHtml(link(documentPath(line.documentId), `#${line.documentId}`)),
                    cell(line.typeLabel),
                    cellHtml(link(itemPath(line.itemId), line.itemName)),
                    cell(`${line.quantity.startsWith('-') ? '' : '+'}${quantityWithUnit(line.quantity, line.baseUnit)}`, RIGHT),
                    cell(quantityWithUnit(line.balanceBefore, line.baseUnit), RIGHT),
                    cell(quantityWithUnit(line.balanceAfter, line.baseUnit), RIGHT),
                    line.unitCost === null
                      ? cellHtml(state('Sin costo', 'no-cost'), 'text-right')
                      : line.costIncomplete
                        ? cellHtml(join([render('partials/report-text', { text: unitCost(line.unitCost) }), state('Costo incompleto', 'no-cost')]), RIGHT)
                        : cell(unitCost(line.unitCost), RIGHT),
                    line.lineTotal === null ? cellHtml(state('Sin costo', 'no-cost'), 'text-right') : cell(money(line.lineTotal), RIGHT),
                    cell(line.author),
                  ]),
                ),
              )
            : null;
        Object.assign(parts, listing(data.page, ['movimiento', 'movimientos'], 'No hay datos en este periodo.', rows, (number) => queryHref(KARDEX_REPORT_PATH, { ...filter }, number)));
        if (data.balance) {
          const unit = data.balance.item.baseUnit;
          parts.extra = render('partials/report-balance', {
            title: `Existencia de ${data.balance.item.name}`,
            rows: join([
              dataRow(`Al inicio del ${dayText(data.range.from)}`, quantityWithUnit(data.balance.opening, unit)),
              dataRow(`Al cierre del ${dayText(data.range.to)}`, quantityWithUnit(data.balance.closing, unit)),
            ]),
          });
        }
      }
      return listPage(
        context,
        'Kardex filtrable',
        'Movimientos del inventario por fecha de registro (días de la hora del negocio), en el orden en que se registraron. Con un solo artículo se muestra también su existencia al inicio y al final del periodo. Por defecto, el mes en curso; como mucho 366 días.',
        KARDEX_REPORT_PATH,
        'Filtrar el Kardex',
        filters,
        errors,
        parts,
        optionsNotice(options),
      );
    },

    /** Valorización (RF-T5-3): actual o al cierre de un día pasado, por categoría y por tipo (actuales; P-T1-3). */
    valuationReport({ context, fecha, today, data, errors = {} }: { context: PageContext; fecha: string; today: string; data: ValuationReportResponse | null; errors?: Record<string, string> }): SafeHtml {
      const filters = dateInput('fecha', 'Al cierre del día (vacío: hoy)', fecha, errors.fecha, today);
      const parts: { extra?: SafeHtml; summary?: string; results?: SafeHtml; pagination?: SafeHtml } = {};
      if (data) {
        const when = data.date === null ? 'Valor actual' : `Valor al cierre del ${dayText(data.date)}`;
        const detail =
          data.entries.length > 0
            ? table(
                'valuation-caption',
                `${when}: detalle por artículo`,
                ['Artículo', 'Categoría', 'Tipo', ['Existencia', 'text-right'], ['CPP', 'text-right'], ['Valor', 'text-right'], 'Estado'],
                data.entries.map((entry) =>
                  row([
                    headCell(link(itemPath(entry.item.id), entry.item.name)),
                    cell(entry.categoryName),
                    cell(TYPE_LABELS[entry.item.type]),
                    cell(quantityWithUnit(entry.quantity, entry.item.baseUnit), RIGHT),
                    entry.avgCost === null ? cellHtml(state('Sin costo', 'no-cost'), 'text-right') : cell(unitCost(entry.avgCost), RIGHT),
                    entry.value === null ? cellHtml(state('Sin costo', 'no-cost'), 'text-right') : cell(signedMoney(entry.value), RIGHT),
                    entry.negative || !entry.item.active ? cellHtml(join([...(entry.negative ? [state('Negativo', 'negative')] : []), ...(entry.item.active ? [] : [state('Inactivo', 'inactive')])])) : cell('—'),
                  ]),
                ),
              )
            : null;
        Object.assign(
          parts,
          listing(data.page, ['artículo', 'artículos'], data.date === null ? 'No hay artículos con existencias.' : 'No hay movimientos registrados hasta ese día: la valorización está vacía.', detail, (number) =>
            queryHref(VALUATION_REPORT_PATH, { fecha }, number),
          ),
        );
        parts.extra =
          data.page.total > 0
            ? join([
                render('partials/report-block', {
                  id: 'valuation-categories',
                  title: `${when} por categoría`,
                  content: join([
                    render('partials/inventory-paragraph', { text: 'Agrupado por la categoría y el tipo actuales del artículo. Los valores negativos y los artículos sin costo van aparte; un artículo sin costo nunca vale 0.' }),
                    valuationGroups('valuation-categories-caption', `${when}: subtotales por categoría`, 'Categoría', data.byCategory, data.totals, (group) => group.name),
                  ]),
                }),
                render('partials/report-block', {
                  id: 'valuation-types',
                  title: `${when} por tipo`,
                  content: valuationGroups('valuation-types-caption', `${when} por tipo de artículo`, 'Tipo', data.byType, data.totals, (group) => TYPE_LABELS[group.key as InventoryItemType] ?? group.name),
                }),
              ])
            : none();
      }
      return listPage(
        context,
        'Valorización',
        'Valor del inventario (existencia × costo promedio, con IVA). Hoy: las existencias actuales. Un día pasado: la existencia y el CPP del último movimiento registrado hasta el final de ese día (fecha de registro, hora del negocio); un artículo sin movimientos hasta entonces no aparece. Los totales suman los valores redondeados de cada artículo.',
        VALUATION_REPORT_PATH,
        'Elegir el día de la valorización',
        filters,
        errors,
        parts,
      );
    },

    /** Compras (RF-T5-4) por fecha del hecho: importe desde los movimientos y la marca «Revertida». */
    purchaseReport({ context, filter, options, data, errors = {} }: { context: PageContext; filter: PurchaseReportFilterValues; options: ReportOptionsResponse | null; data: PurchaseReportResponse | null; errors?: Record<string, string> }): SafeHtml {
      const today = options?.today ?? '';
      const filters = join([
        dateInput('desde', 'Desde (fecha del hecho)', filter.desde || data?.range.from || '', errors.desde, today),
        dateInput('hasta', 'Hasta (fecha del hecho)', filter.hasta || data?.range.to || '', errors.hasta, today),
        select('proveedor', 'Proveedor', [option('', 'Todos', filter.proveedor), ...chosen(options, filter.proveedor, 'Proveedor elegido'), ...(options?.suppliers ?? []).map((supplier) => option(String(supplier.id), supplier.active ? supplier.name : `${supplier.name} (inactivo)`, filter.proveedor))], errors.proveedor),
        itemSelect(options, filter.articulo, errors.articulo, 'Todos'),
      ]);
      const parts: { extra?: SafeHtml; summary?: string; results?: SafeHtml; pagination?: SafeHtml } = {};
      if (data) {
        const rows =
          data.rows.length > 0
            ? table(
                'purchases-caption',
                `Compras con fecha del hecho del ${dayText(data.range.from)} al ${dayText(data.range.to)}`,
                ['Fecha del hecho', 'Documento', 'Folio', 'Proveedor', 'Criterio de IVA', ['Importe', 'text-right'], 'Estado'],
                data.rows.map(({ document, amount, reversed }) =>
                  row([
                    headText(dayText(document.occurredOn)),
                    cellHtml(link(documentPath(document.id), `#${document.id}`)),
                    cell(document.reference ?? '—'),
                    cell(document.supplier?.name ?? 'Sin proveedor'),
                    cell(document.costBasis ? (COST_BASIS_LABELS[document.costBasis] ?? document.costBasis) : '—'),
                    cell(signedMoney(amount), RIGHT),
                    reversed ? cellHtml(state('Revertida', 'reversed')) : cell('Vigente'),
                  ]),
                ),
              )
            : null;
        Object.assign(parts, listing(data.page, ['compra', 'compras'], 'No hay datos en este periodo.', rows, (number) => queryHref(PURCHASE_REPORT_PATH, { ...filter }, number)));
      }
      return listPage(
        context,
        'Compras',
        'Compras por fecha del hecho (la fecha de la factura o nota), aunque se hayan registrado después. El importe es la suma de los importes de sus líneas. Por defecto, el mes en curso; como mucho 366 días.',
        PURCHASE_REPORT_PATH,
        'Filtrar las compras',
        filters,
        errors,
        parts,
        optionsNotice(options),
      );
    },

    /** Evolución del precio de compra de un artículo (RF-T5-4): una fila por compra, en orden cronológico. */
    priceReport({ context, filter, options, data, errors = {} }: { context: PageContext; filter: PriceReportFilterValues; options: ReportOptionsResponse | null; data: PriceHistoryResponse | null; errors?: Record<string, string> }): SafeHtml {
      const today = options?.today ?? '';
      const filters = join([
        itemSelect(options, filter.articulo, errors.articulo, 'Elige un artículo'),
        dateInput('desde', 'Desde (fecha del hecho)', filter.desde || data?.range.from || '', errors.desde, today),
        dateInput('hasta', 'Hasta (fecha del hecho)', filter.hasta || data?.range.to || '', errors.hasta, today),
      ]);
      const parts: { extra?: SafeHtml; summary?: string; results?: SafeHtml; pagination?: SafeHtml } = {};
      if (data) {
        const unit = data.item.baseUnit;
        const rows =
          data.entries.length > 0
            ? table(
                'prices-caption',
                `Compras de ${data.item.name} del ${dayText(data.range.from)} al ${dayText(data.range.to)}, en orden cronológico`,
                ['Fecha del hecho', 'Documento', 'Proveedor', ['Cantidad', 'text-right'], ['Costo por unidad base', 'text-right'], ['Variación', 'text-right'], ['Variación %', 'text-right'], 'Estado'],
                data.entries.map((entry) =>
                  row([
                    headText(dayText(entry.occurredOn)),
                    cellHtml(link(documentPath(entry.documentId), `#${entry.documentId}`)),
                    cell(entry.supplier ?? 'Sin proveedor'),
                    cell(quantityWithUnit(entry.quantity, unit), RIGHT),
                    entry.unitCost === null ? cellHtml(state('Sin costo', 'no-cost'), 'text-right') : cell(`${unitCost(entry.unitCost)}${unit ? ` / ${unit}` : ''}`, RIGHT),
                    cell(entry.variation === null ? '—' : signedCost(entry.variation.amount), RIGHT),
                    cell(entry.variation?.percent ? signedPercent(entry.variation.percent) : '—', RIGHT),
                    entry.reversed ? cellHtml(state('Revertida: no cuenta para la variación', 'reversed')) : cell('Vigente'),
                  ]),
                ),
              )
            : null;
        parts.summary = data.entries.length === 1 ? '1 compra.' : `${data.entries.length} compras.`;
        parts.results = rows ?? render('partials/empty', { text: 'No hay datos en este periodo.' });
      } else if (filter.articulo === '' && Object.keys(errors).length === 0) {
        parts.results = render('partials/empty', { text: 'Elige un artículo para ver la evolución de su precio de compra.' });
      }
      return listPage(
        context,
        'Evolución de precios',
        'Costo por unidad base de cada compra de un artículo, por fecha del hecho, y su variación frente a la compra vigente anterior (aunque sea de antes del periodo). Las compras revertidas aparecen marcadas y no cuentan para la variación.',
        PRICE_REPORT_PATH,
        'Elegir el artículo y el periodo',
        filters,
        errors,
        parts,
        optionsNotice(options),
      );
    },

    /** Mermas (RF-T5-5) por fecha del hecho: filas por motivo y artículo, subtotales por motivo y total (P-T1-2). */
    wasteReport({ context, filter, options, data, errors = {} }: { context: PageContext; filter: WasteReportFilterValues; options: ReportOptionsResponse | null; data: WasteReportResponse | null; errors?: Record<string, string> }): SafeHtml {
      const today = options?.today ?? '';
      const filters = join([
        dateInput('desde', 'Desde (fecha del hecho)', filter.desde || data?.range.from || '', errors.desde, today),
        dateInput('hasta', 'Hasta (fecha del hecho)', filter.hasta || data?.range.to || '', errors.hasta, today),
        itemSelect(options, filter.articulo, errors.articulo, 'Todos'),
        categorySelect(options, filter.categoria, errors.categoria),
        select('motivo', 'Motivo', [option('', 'Todos', filter.motivo), ...INVENTORY_WASTE_REASONS.map((reason) => option(reason, OUTFLOW_REASON_LABELS[reason] ?? reason, filter.motivo))], errors.motivo),
        authorSelect(options, filter.usuario, errors.usuario),
      ]);
      const parts: { extra?: SafeHtml; summary?: string; results?: SafeHtml; pagination?: SafeHtml } = {};
      if (data) {
        const label = (reason: string) => OUTFLOW_REASON_LABELS[reason] ?? reason;
        const movementsHref = (itemId: number) => `${KARDEX_REPORT_PATH}?${new URLSearchParams({ desde: data.range.from, hasta: data.range.to, articulo: String(itemId), tipo: 'merma' }).toString()}`;
        parts.summary = data.rows.length === 1 ? '1 fila.' : `${data.rows.length} filas.`;
        parts.results =
          data.rows.length > 0
            ? join([
                table(
                  'waste-caption',
                  `Mermas con fecha del hecho del ${dayText(data.range.from)} al ${dayText(data.range.to)}, por motivo y artículo`,
                  ['Motivo', 'Artículo', ['Cantidad perdida', 'text-right'], ['Valor', 'text-right'], 'Estado', 'Movimientos'],
                  data.rows.map((row) =>
                    tableRow([
                      headText(label(row.reason)),
                      cellHtml(link(itemPath(row.item.id), row.item.name)),
                      cell(quantityWithUnit(row.quantity, row.item.baseUnit), RIGHT),
                      costCell(row.value),
                      row.noCostLines > 0 ? cellHtml(state(row.noCostLines === 1 ? '1 línea sin costo' : `${row.noCostLines} líneas sin costo`, 'no-cost')) : cell('—'),
                      cellHtml(link(movementsHref(row.item.id), 'Ver en el Kardex')),
                    ]),
                  ),
                  [headText('Total'), cell(''), cell(''), costCell(data.total.value), cell(data.total.noCostLines > 0 ? `${data.total.noCostLines} sin costo` : '—'), cell('')],
                ),
              ])
            : render('partials/empty', { text: 'No hay datos en este periodo.' });
        parts.extra =
          data.rows.length > 0
            ? render('partials/report-block', {
                id: 'waste-reasons',
                title: 'Mermas por motivo',
                content: join([
                  render('partials/inventory-paragraph', { text: 'Cada valor es la suma de los importes de sus movimientos, redondeada una vez; los subtotales y el total suman las filas. Una merma revertida cuenta en el periodo de la reversión, con signo contrario. «Ver en el Kardex» usa la fecha de registro.' }),
                  table(
                    'waste-reasons-caption',
                    'Subtotales de las mermas por motivo',
                    ['Motivo', ['Artículos', 'text-right'], ['Valor', 'text-right'], ['Líneas sin costo', 'text-right']],
                    data.byReason.map((group) => tableRow([headText(label(group.reason)), cell(String(group.count), RIGHT), costCell(group.value), cell(String(group.noCostLines), RIGHT)])),
                    [headText('Total'), cell(String(data.rows.length), RIGHT), costCell(data.total.value), cell(String(data.total.noCostLines), RIGHT)],
                  ),
                ]),
              })
            : none();
      }
      return listPage(
        context,
        'Mermas',
        'Lo que se perdió en un periodo, por fecha del hecho (la del documento), aunque se haya registrado después. La cantidad va en la unidad base y el valor al costo de salida. Por defecto, el mes en curso; como mucho 366 días.',
        WASTE_REPORT_PATH,
        'Filtrar las mermas',
        filters,
        errors,
        parts,
        optionsNotice(options),
      );
    },

    /** Consumo de los insumos clave (RF-T5-6): columnas por tipo; total = producción + merma + consumo interno; diferencias aparte. */
    consumptionReport({ context, filter, options, data, errors = {} }: { context: PageContext; filter: ConsumptionReportFilterValues; options: ReportOptionsResponse | null; data: ConsumptionReportResponse | null; errors?: Record<string, string> }): SafeHtml {
      const today = options?.today ?? '';
      const filters = join([
        dateInput('desde', 'Desde (fecha del hecho)', filter.desde || data?.range.from || '', errors.desde, today),
        dateInput('hasta', 'Hasta (fecha del hecho)', filter.hasta || data?.range.to || '', errors.hasta, today),
        categorySelect(options, filter.categoria, errors.categoria),
      ]);
      const parts: { extra?: SafeHtml; summary?: string; results?: SafeHtml; pagination?: SafeHtml } = {};
      if (data) {
        const amount = (value: ReportAmount, unit: string | null, signed = false) =>
          cellHtml(
            join([
              render('partials/report-text', { text: `${signed && !value.quantity.startsWith('-') && !/^0+\.0+$/.test(value.quantity) ? '+' : ''}${quantityWithUnit(value.quantity, unit)}` }),
              value.value === null ? state('Sin costo', 'no-cost') : render('partials/report-text', { text: signedMoney(value.value) }),
              ...noCostNote(value),
            ]),
            RIGHT,
          );
        parts.summary = data.rows.length === 1 ? '1 insumo clave.' : `${data.rows.length} insumos clave.`;
        parts.results =
          data.rows.length > 0
            ? table(
                'consumption-caption',
                `Consumo de los insumos clave con fecha del hecho del ${dayText(data.range.from)} al ${dayText(data.range.to)}`,
                ['Insumo clave', ['Producción', 'text-right'], ['Merma', 'text-right'], ['Consumo interno', 'text-right'], ['Venta', 'text-right'], ['Total de consumo', 'text-right'], ['Diferencias (ajuste y conteo)', 'text-right']],
                data.rows.map((row) =>
                  tableRow([
                    headCell(join([link(itemPath(row.item.id), row.item.name), ...(row.item.inventoriable ? [] : [render('partials/report-text', { text: 'No lleva existencias: su consumo es 0.' })])])),
                    amount(row.production, row.item.baseUnit),
                    amount(row.waste, row.item.baseUnit),
                    amount(row.internalUse, row.item.baseUnit),
                    amount(row.sale, row.item.baseUnit),
                    amount(row.total, row.item.baseUnit),
                    amount(row.differences, row.item.baseUnit, true),
                  ]),
                ),
                [headText('Total (valor)'), totalCell(data.totals.production), totalCell(data.totals.waste), totalCell(data.totals.internalUse), totalCell(data.totals.sale), totalCell(data.totals.total), totalCell(data.totals.differences)],
              )
            : render('partials/empty', { text: 'No hay insumos clave. Márcalos en la ficha del artículo («Insumo clave»).' });
        parts.extra = render('partials/inventory-paragraph', {
          text: 'Producción: lo que salió de cada insumo en los lotes (la entrada del producto no cuenta). Venta: lo que salió por las recetas de los productos vendidos, menos lo devuelto al anular ventas. Las devoluciones a proveedor no son consumo. Las diferencias de ajustes y conteos van aparte, con signo (positivo: entró). Una reversión cuenta en su periodo, con signo contrario. El total de consumo suma los valores de cada columna.',
        });
      }
      return listPage(
        context,
        'Consumo de insumos clave',
        'Cuánto salió de cada insumo clave en un periodo, por fecha del hecho, en cantidad (unidad base) y valor. Por defecto, el mes en curso; como mucho 366 días.',
        CONSUMPTION_REPORT_PATH,
        'Filtrar el consumo',
        filters,
        errors,
        parts,
        optionsNotice(options),
      );
    },

    /** Escandallos (RF-T5-8): recetas vigentes hoy o al cierre de un día pasado, con su costo (RN-T5-6). */
    costSheetList({ context, filter, today, data, errors = {} }: { context: PageContext; filter: { fecha: string; tipo: string }; today: string; data: CostSheetListResponse | null; errors?: Record<string, string> }): SafeHtml {
      const filters = join([
        dateInput('fecha', 'Al cierre del día (vacío: hoy)', filter.fecha, errors.fecha, today),
        select('tipo', 'Tipo', [option('', 'Compuestos', filter.tipo), option('intermedio', 'Intermedios', filter.tipo)], errors.tipo),
      ]);
      const parts: { extra?: SafeHtml; summary?: string; results?: SafeHtml; pagination?: SafeHtml } = {};
      if (data) {
        const when = data.date === null ? 'hoy' : `al cierre del ${dayText(data.date)}`;
        const detailHref = (itemId: number) => (data.date === null ? costSheetPath(itemId) : `${costSheetPath(itemId)}?${new URLSearchParams({ fecha: data.date }).toString()}`);
        const rows =
          data.entries.length > 0
            ? table(
                'cost-sheets-caption',
                `Escandallos de ${data.type === 'intermedio' ? 'los Intermedios' : 'los Compuestos'} ${when}`,
                ['Artículo', ['Versión', 'text-right'], ['Costo total', 'text-right'], ['Rendimiento', 'text-right'], ['Costo por unidad', 'text-right']],
                data.entries.map((entry) =>
                  row([
                    headCell(link(detailHref(entry.item.id), entry.item.name)),
                    cell(`v${entry.version.number}`, RIGHT),
                    entry.total === null ? cellHtml(state(missingText(entry.missing.length), 'no-cost'), 'text-right') : cell(unitCost(entry.total), RIGHT),
                    cell(quantityWithUnit(entry.yieldQuantity, entry.item.baseUnit), RIGHT),
                    entry.unitCost === null ? cellHtml(state('Sin costo', 'no-cost'), 'text-right') : cell(perUnit(entry.unitCost, entry.item.baseUnit), RIGHT),
                  ]),
                ),
              )
            : null;
        Object.assign(
          parts,
          listing(data.page, ['receta', 'recetas'], data.date === null ? 'No hay recetas vigentes de este tipo.' : 'Ese día no había recetas vigentes de este tipo.', rows, (number) => queryHref(COST_SHEETS_PATH, filter, number)),
        );
        parts.extra = render('partials/inventory-paragraph', {
          text:
            data.date === null
              ? 'Hoy: el mismo costo que la pantalla de cada receta (CPP de las existencias, costo de referencia o la receta del Intermedio).'
              : 'Al cierre del día: la versión de receta vigente entonces, el CPP del último movimiento hasta ese día y el costo de referencia de esa fecha. Los nombres son los actuales.',
        });
      }
      return listPage(
        context,
        'Escandallos',
        'Costo de cada platillo con su receta vigente, por porción (unidad base), con 4 decimales. Hoy o al cierre de un día pasado (hora del negocio). Un costo que falta nunca se toma como 0.',
        COST_SHEETS_PATH,
        'Filtrar los escandallos',
        filters,
        errors,
        parts,
      );
    },

    /** Escandallo de un artículo por ingrediente: cantidad bruta, costo unitario, fuente e importe. */
    costSheetDetail({ context, itemId, fecha, today, data, errors = {} }: { context: PageContext; itemId: number; fecha: string; today: string; data: CostSheetDetailResponse | null; errors?: Record<string, string> }): SafeHtml {
      const filters = dateInput('fecha', 'Al cierre del día (vacío: hoy)', fecha, errors.fecha, today);
      const parts: { extra?: SafeHtml; summary?: string; results?: SafeHtml; pagination?: SafeHtml } = {};
      const current = data?.current ?? null;
      if (data && current === null) {
        parts.results = render('partials/empty', { text: `${data.item.name} no tenía receta vigente ${data.date === null ? 'hoy' : `al cierre del ${dayText(data.date)}`}.` });
      }
      if (data && current !== null) {
        const when = data.date === null ? 'hoy' : `al cierre del ${dayText(data.date)}`;
        const costOrMissing = (value: string | null) => (value === null ? cellHtml(state('Sin costo', 'no-cost'), 'text-right') : cell(unitCost(value), RIGHT));
        parts.summary = `Versión ${current.version.number}. Rinde ${quantityWithUnit(current.yieldQuantity, data.item.baseUnit)}. Costo por unidad: ${current.unitCost === null ? 'Sin costo' : perUnit(current.unitCost, data.item.baseUnit)}.`;
        parts.results = table(
          'cost-sheet-caption',
          `Escandallo de ${data.item.name} ${when}, por ingrediente`,
          ['Ingrediente', ['Cantidad bruta', 'text-right'], ['Costo unitario', 'text-right'], 'Fuente', ['Importe', 'text-right']],
          current.lines.map((line) =>
            row([
              headCell(link(itemPath(line.ingredient.id), line.ingredient.name)),
              cell(quantityWithUnit(line.grossQuantity, line.ingredient.baseUnit), RIGHT),
              costOrMissing(line.unitCost),
              cell(SOURCE_LABELS[line.source]),
              costOrMissing(line.cost),
            ]),
          ),
          [headText('Costo total'), cell(''), cell(''), cell(''), costOrMissing(current.total)],
        );
        parts.extra = join([
          ...(current.missing.length > 0
            ? [
                notice({
                  tone: 'error',
                  title: current.missing.length === 1 ? 'Sin costo: falta el costo de 1 ingrediente.' : `Sin costo: falta el costo de ${current.missing.length} ingredientes.`,
                  paragraphs: current.missing.map((missing) => (missing.path.length > 1 ? `${missing.name} (en ${missing.path.join(' → ')})` : missing.name)),
                }),
              ]
            : []),
          render('partials/inventory-paragraph', {
            text: data.date === null ? 'Hoy coincide con la pantalla de la receta.' : 'Versión, CPP y costo de referencia de esa fecha; los nombres son los actuales.',
          }),
        ]);
      }
      return listPage(
        context,
        data ? `Escandallo: ${data.item.name}` : 'Escandallo',
        'Costo de la receta por ingrediente, con 4 decimales, hoy o al cierre de un día pasado (hora del negocio). Fuente: CPP de las existencias, costo de referencia o la receta del Intermedio.',
        costSheetPath(itemId),
        'Elegir la fecha',
        filters,
        errors,
        parts,
      );
    },
  };
}

