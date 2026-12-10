import {
  SALE_NO_DISCOUNT_LABELS,
  SALES_MANAGER_ROLES,
  pesos,
  type PublicBusinessId,
  type SaleAnyResponse,
  type SaleLinkHistoryResponse,
  type SaleLinkItemsResponse,
  type SaleLinkListResponse,
  type SaleListAnyResponse,
  type SalePendingResponse,
  type SaleUnitDto,
} from '@restaurante/contracts';
import type { Renderer, SafeHtml } from '@restaurante/web';

import type { NoticeOptions, PageContext, PageOptions } from './index.ts';
import { TYPE_LABELS, itemPath } from './inventory.ts';
import { DATE_HELP, dayText, documentPath, quantityWithUnit } from './inventory-kardex.ts';
import { money } from './inventory-recipes.ts';

/**
 * Ventas en el admin (REQ-F-056, PR 2): lista del día, detalle, anulación, pendientes y enlaces con su historial.
 * El punto de venta (PR 3) está en sales-pos.ts. Sin JavaScript: filtros GET y formularios POST con redirección 303.
 * El Cajero ve solo las ventas de hoy y nunca costos (la API ya no se los manda). Tablas con `caption` y `th`;
 * los estados llevan texto, no solo color.
 */

export const SALES_PATH = '/ventas';
export const SALES_PENDING_PATH = `${SALES_PATH}/pendientes`;
export const SALES_LINKS_PATH = `${SALES_PATH}/enlaces`;
export const SALE_LINK_EDIT_PATH = `${SALES_LINKS_PATH}/editar`;
export const SALE_LINK_REMOVE_PATH = `${SALES_LINKS_PATH}/quitar`;
export const SALE_LINK_HISTORY_PATH = `${SALES_LINKS_PATH}/historial`;
/** Punto de venta (PR 3; vistas en sales-pos.ts): productos, resumen y cobro. */
export const SALE_NEW_PATH = `${SALES_PATH}/nueva`;
export const SALE_REVIEW_PATH = `${SALE_NEW_PATH}/resumen`;
export const SALE_CHECKOUT_PATH = `${SALE_NEW_PATH}/cobro`;
export const salePath = (id: number): string => `${SALES_PATH}/${id}`;
export const saleCancelPath = (id: number): string => `${salePath(id)}/anular`;
const withUnit = (path: string, business: string, unitKey: string): string => `${path}?${new URLSearchParams({ negocio: business, unidad: unitKey }).toString()}`;
export const saleLinkEditPath = (business: string, unitKey: string): string => withUnit(SALE_LINK_EDIT_PATH, business, unitKey);
export const saleLinkHistoryPath = (business: string, unitKey: string): string => withUnit(SALE_LINK_HISTORY_PATH, business, unitKey);
export const linksPathFor = (business: string): string => `${SALES_LINKS_PATH}?${new URLSearchParams({ negocio: business }).toString()}`;

const BUSINESS_LABELS: Readonly<Record<PublicBusinessId, string>> = Object.freeze({ molotes: 'Molotes', birria: 'Birria El Muñeco' });
const STATUS_LABELS: Readonly<Record<string, string>> = Object.freeze({ vigente: 'Vigente', anulada: 'Anulada' });
const ACTION_LABELS: Readonly<Record<string, string>> = Object.freeze({ crear: 'Enlace creado', cambiar: 'Enlace cambiado', quitar: 'Enlace quitado' });

/** «Molote de queso · Orden de 3» o solo el producto. */
export const unitName = (unit: { productName: string; label?: string | null; unitLabel?: string | null }): string => {
  const label = unit.label ?? unit.unitLabel ?? null;
  return label ? `${unit.productName} · ${label}` : unit.productName;
};
/** Hora local de un instante ISO con desfase («2026-10-26T12:05:00-06:00» -> «12:05»). */
const timeText = (iso: string): string => /T(\d{2}:\d{2})/.exec(iso)?.[1] ?? '';
/** Pagos con el nombre de su forma en el catálogo (REQ-F-057; lo manda la API). */
const paymentsText = (payments: readonly { name: string; amountCents: number }[]): string => payments.map((payment) => `${payment.name} ${pesos(payment.amountCents)}`).join(' + ');

export interface SaleListFilterValues {
  fecha: string;
  negocio: string;
  estado: string;
}

interface SalesViewHelpers {
  render: Renderer['render'];
  join: Renderer['join'];
  attrs: (entries: [string, string | number | boolean | undefined][]) => SafeHtml;
  page: (options: PageOptions) => SafeHtml;
  notice: (options: NoticeOptions) => SafeHtml;
  errorSummary: (errors: Record<string, string>, fields: readonly { name: string; label: string }[]) => SafeHtml | null;
  fieldId: (name: string) => string;
  displayDate: (iso: string | null) => string;
}

export function createSalesViews({ render, join, attrs, page, notice, errorSummary, fieldId, displayDate }: SalesViewHelpers) {
  const none = () => join([]);
  const selected = (on: boolean) => (on ? render('partials/selected') : none());
  const option = (value: string, label: string, current: string) => render('partials/option', { value, label, selected: selected(value === current) });
  const actionLink = (href: string, label: string) => render('partials/action-link', { href, label });
  const cell = (text: string, align = '') => render('partials/report-cell', { text, align });
  const cellHtml = (content: SafeHtml, align = '') => render('partials/report-cell-html', { content, align });
  const link = (href: string, text: string) => render('partials/recipe-link', { href, text });
  const row = (cells: SafeHtml[]) => render('partials/report-row', { cells: join(cells) });
  const head = (labels: readonly (string | [string, string])[]) =>
    join(labels.map((entry) => (typeof entry === 'string' ? render('partials/report-th', { label: entry, align: '' }) : render('partials/report-th', { label: entry[0], align: entry[1] }))));
  const table = (captionId: string, caption: string, labels: readonly (string | [string, string])[], rows: SafeHtml[]) =>
    render('partials/report-table', { captionId, caption, head: head(labels), rows: join(rows), foot: none() });
  const state = (text: string, modifier: 'negative' | 'no-cost' | 'reversed' | 'inactive') =>
    render('partials/kardex-state', { text, modifier, icon: modifier === 'negative' || modifier === 'reversed' ? '⚠' : '•', toneClass: modifier === 'negative' || modifier === 'reversed' ? 'text-error' : 'text-maiz' });
  const dataRows = (entries: [string, string][]) => render('partials/recipe-summary', { rows: join(entries.map(([term, value]) => render('partials/inventory-data-row', { term, value }))) });
  const section = (id: string, title: string, content: SafeHtml) => render('partials/inventory-section', { id, title, content });
  const salesPage = (title: string, context: PageContext, sectionName: PageOptions['section'], body: SafeHtml) => page({ title, context, section: sectionName, body });
  const RIGHT = 'text-right tabular-nums';
  const isManager = (context: PageContext) => SALES_MANAGER_ROLES.includes(context.user.role);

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
  const input = (name: string, label: string, value: string, error: string | undefined, help: string | null, extra: [string, string | number | boolean | undefined][] = []) => {
    const field = describe(name, help, error);
    return render('partials/field-input', { ...field, label, optional: '', span: '', value, attrs: attrs([...extra, ...field.aria]) });
  };
  const select = (name: string, label: string, options: SafeHtml[], error: string | undefined, help: string | null = null) => {
    const field = describe(name, help, error);
    return render('partials/field-select', { ...field, label, span: '', attrs: attrs(field.aria), options: join(options) });
  };
  const textarea = (name: string, label: string, value: string, error: string | undefined, help: string, max: number) => {
    const field = describe(name, help, error);
    return render('partials/field-textarea', { ...field, label, optional: '', value, attrs: attrs([['maxlength', max], ['required', true], ...field.aria]) });
  };
  const generalErrors = (errors: Record<string, string>, known: readonly string[]) => {
    const rest = Object.entries(errors).filter(([key]) => !known.includes(key));
    return rest.length > 0 ? [notice({ tone: 'error', title: 'No se pudo completar.', paragraphs: rest.map(([, message]) => message) })] : [];
  };

  function pagination(info: { number: number; size: number; total: number }, hrefFor: (page: number) => string): SafeHtml {
    const pages = Math.max(1, Math.ceil(info.total / info.size));
    if (pages <= 1) return none();
    const pageLink = (number: number, label: string) => render('partials/inventory-page-link', { href: hrefFor(number), label });
    return render('partials/inventory-pagination', {
      text: `Página ${Math.min(info.number, pages)} de ${pages}`,
      links: join([...(info.number > 1 ? [pageLink(Math.min(info.number, pages) - 1, 'Anterior')] : []), ...(info.number < pages ? [pageLink(info.number + 1, 'Siguiente')] : [])]),
    });
  }

  const marks = (sale: { status: string; noDiscount: boolean; costIncomplete?: boolean }): SafeHtml =>
    join([
      ...(sale.status === 'anulada' ? [state('Anulada', 'reversed')] : []),
      ...(sale.noDiscount ? [state('Sin descuento', 'no-cost')] : []),
      ...(sale.costIncomplete ? [state('Costo incompleto', 'no-cost')] : []),
    ]);

  return {
    /** Ventas de un día (RF-7): el Cajero, solo las de hoy y sin costos. */
    salesList({ context, data, filter, errors = {}, notices = [] }: { context: PageContext; data: SaleListAnyResponse | null; filter: SaleListFilterValues; errors?: Record<string, string>; notices?: SafeHtml[] }): SafeHtml {
      const anyDate = data?.anyDate ?? isManager(context);
      const filters = join([
        ...(anyDate ? [input('fecha', 'Fecha', filter.fecha, errors.date ?? errors.fecha, DATE_HELP, [['type', 'date']])] : []),
        select('negocio', 'Negocio', [option('', 'Los dos', filter.negocio), ...(['molotes', 'birria'] as const).map((business) => option(business, BUSINESS_LABELS[business], filter.negocio))], errors.business ?? errors.negocio),
        select('estado', 'Estado', [option('', 'Todas', filter.estado), option('vigente', 'Vigentes', filter.estado), option('anulada', 'Anuladas', filter.estado)], errors.status ?? errors.estado),
      ]);
      const costs = data?.costsVisible === true;
      const labels: (string | [string, string])[] = ['Folio', 'Hora', 'Negocio', ['Total', 'text-right'], 'Pagos', ...(costs ? [['Costo', 'text-right'] as [string, string]] : []), 'Cajero', 'Estado'];
      // El Cajero recibe el resumen sin costos (`costsVisible: false`); aquí ambos se leen como uno con costo opcional.
      const summaries: (SaleListAnyResponse['sales'][number] & { costTotal?: string; costIncomplete?: boolean })[] = data?.sales ?? [];
      const rows = summaries.map((sale) =>
        row([
          cellHtml(link(salePath(sale.id), `Folio ${sale.folio}`)),
          cell(timeText(sale.soldAt)),
          cell(BUSINESS_LABELS[sale.business]),
          cell(pesos(sale.totalCents), RIGHT),
          cell(paymentsText(sale.payments)),
          ...(costs ? [cell(sale.costTotal === undefined ? '—' : money(sale.costTotal), RIGHT)] : []),
          cell(sale.author),
          cellHtml(sale.status === 'vigente' && !sale.noDiscount && sale.costIncomplete !== true ? render('partials/report-text', { text: 'Vigente' }) : marks(sale)),
        ]),
      );
      const date = data?.date ?? filter.fecha;
      const query = (pageNumber: number) => `${SALES_PATH}?${new URLSearchParams({ ...(anyDate && filter.fecha ? { fecha: filter.fecha } : {}), ...(filter.negocio ? { negocio: filter.negocio } : {}), ...(filter.estado ? { estado: filter.estado } : {}), pagina: String(pageNumber) }).toString()}`;
      const total = data?.page.total ?? 0;
      return salesPage('Ventas', context, 'sales', render('pages/sales-list', {
        title: 'Ventas',
        intro: anyDate
          ? 'Ventas registradas en el día elegido (hora del negocio), de la más reciente a la más antigua. Abre una para ver su detalle o anularla.'
          : 'Ventas registradas hoy, de la más reciente a la más antigua.',
        actions: join([actionLink(SALE_NEW_PATH, 'Nueva venta'), ...(isManager(context) ? [actionLink(SALES_PENDING_PATH, 'Pendientes'), actionLink(SALES_LINKS_PATH, 'Enlaces')] : [])]),
        notices: join([...notices, ...generalErrors(errors, ['date', 'fecha', 'business', 'negocio', 'status', 'estado', 'page'])]),
        action: SALES_PATH,
        filterLabel: 'Filtrar ventas',
        filters,
        extra: none(),
        summary: data ? `${total === 1 ? '1 venta' : `${total} ventas`} del ${dayText(date)}.` : '',
        results: rows.length > 0 ? table('sales-caption', `Ventas del ${date ? dayText(date) : 'día'}`, labels, rows) : render('partials/empty', { text: data ? 'No hay ventas con estos filtros.' : 'Corrige los filtros para ver las ventas.' }),
        pagination: data ? pagination(data.page, query) : none(),
      }));
    },

    /** Detalle de una venta (RF-7 y RF-8); costos, documento y «Anular» solo para quien gestiona. */
    saleDetail({ context, data, notices = [] }: { context: PageContext; data: SaleAnyResponse; notices?: SafeHtml[] }): SafeHtml {
      const { sale } = data;
      const full = data.costsVisible ? data.sale : null;
      const title = `Venta folio ${sale.folio}`;
      const lineRows = sale.lines.map((line, index) => {
        const fullLine = full?.lines[index];
        return row([
          cell(unitName(line)),
          cell(String(line.quantity), RIGHT),
          cell(pesos(line.unitPriceCents), RIGHT),
          cell(pesos(line.amountCents), RIGHT),
          cellHtml(line.noDiscountReason ? state(SALE_NO_DISCOUNT_LABELS[line.noDiscountReason], 'no-cost') : render('partials/report-text', { text: 'Descontada' })),
          ...(fullLine ? [fullLine.costValue === null ? cellHtml(state(fullLine.costIncomplete ? 'Costo incompleto' : 'Sin costo', 'no-cost'), 'text-right') : cell(`${money(fullLine.costValue)}${fullLine.costIncomplete ? ' (incompleto)' : ''}`, RIGHT)] : []),
        ]);
      });
      const facts: [string, string][] = [
        ['Negocio', BUSINESS_LABELS[sale.business]],
        ['Fecha del negocio', dayText(sale.businessDate)],
        ['Hora de la venta', displayDate(sale.soldAt)],
        ['Registrada', displayDate(sale.recordedAt)],
        ['Cajero', sale.author],
        ['Estado', STATUS_LABELS[sale.status] ?? sale.status],
        ['Total', pesos(sale.totalCents)],
        ['Pagos', paymentsText(sale.payments)],
        ...(sale.tip ? ([['Propina (aparte del total)', `${pesos(sale.tip.amountCents)} en ${sale.tip.name}`]] as [string, string][]) : []),
        ...(sale.lateNote ? ([['Nota de captura diferida', sale.lateNote]] as [string, string][]) : []),
        ...(full ? ([['Costo de lo vendido', `${money(full.costTotal)}${full.costIncomplete ? ' (costo incompleto)' : ''}`]] as [string, string][]) : []),
        ...(sale.cancelledAt ? ([['Anulada', `${displayDate(sale.cancelledAt)} por ${sale.cancelledBy ?? ''}`], ['Motivo de la anulación', sale.cancelReason ?? '']] as [string, string][]) : []),
      ];
      const documents = full
        ? [
            ...(full.documentId !== null ? [render('partials/link-paragraph', { href: documentPath(full.documentId), label: `Documento del Kardex #${full.documentId}` })] : [render('partials/inventory-paragraph', { text: 'Esta venta no descontó inventario (todas sus líneas quedaron «Sin descuento»).' })]),
            ...(full.cancelDocumentId !== null ? [render('partials/link-paragraph', { href: documentPath(full.cancelDocumentId), label: `Reversión del Kardex #${full.cancelDocumentId}` })] : []),
          ]
        : [];
      return salesPage(title, context, 'sales', render('pages/inventory-detail', {
        backHref: SALES_PATH,
        backLabel: 'Volver a ventas',
        eyebrow: 'Ventas',
        title,
        subtitle: `${BUSINESS_LABELS[sale.business]} · ${pesos(sale.totalCents)}`,
        actions: isManager(context) && sale.status === 'vigente' ? actionLink(saleCancelPath(sale.id), 'Anular') : none(),
        buttons: none(),
        notices: join(notices),
        sections: join([
          section('sale-data', 'Datos de la venta', dataRows(facts)),
          section(
            'sale-lines',
            'Productos',
            table('sale-lines-caption', 'Productos vendidos', ['Producto', ['Cantidad', 'text-right'], ['Precio', 'text-right'], ['Importe', 'text-right'], 'Inventario', ...(full ? [['Costo', 'text-right'] as [string, string]] : [])], lineRows),
          ),
          ...(full ? [section('sale-documents', 'Inventario', join(documents))] : []),
        ]),
      }));
    },

    /** Anulación (RF-8): motivo obligatorio; conserva el folio y devuelve las existencias. */
    saleCancelForm({ context, data, reason, errors = {}, notices = [] }: { context: PageContext; data: SaleAnyResponse; reason: string; errors?: Record<string, string>; notices?: SafeHtml[] }): SafeHtml {
      const { sale } = data;
      const title = `Anular la venta folio ${sale.folio}`;
      const summary = errorSummary(errors, errors.reason ? [{ name: 'reason', label: 'Motivo de la anulación' }] : []);
      return salesPage(title, context, 'sales', render('pages/inventory-simple-form', {
        backHref: salePath(sale.id),
        backLabel: 'Volver a la venta',
        title,
        notices: join([...(summary ? [summary] : []), ...notices]),
        before: render('partials/inventory-paragraph', {
          text: `La venta de ${pesos(sale.totalCents)} queda «Anulada» con su folio y su detalle, y lo que descontó vuelve al inventario con una reversión en el Kardex, al costo con que salió. Una venta anulada no se puede volver a anular.`,
        }),
        formId: 'sale-cancel-form',
        action: saleCancelPath(sale.id),
        csrfToken: context.csrfToken,
        hidden: none(),
        fields: textarea('reason', 'Motivo de la anulación', reason, errors.reason, 'Obligatorio, máximo 400 caracteres.', 400),
        buttons: render('partials/submit', { value: 'cancel', label: 'Anular venta' }),
      }));
    },

    /** Pendientes (RF-5): líneas sin descuento o con costo incompleto y unidades sin enlace. */
    salePending({ context, data, filter, errors = {} }: { context: PageContext; data: SalePendingResponse | null; filter: { desde: string; hasta: string }; errors?: Record<string, string> }): SafeHtml {
      const filters = join([input('desde', 'Desde', filter.desde, errors.from ?? errors.desde, DATE_HELP, [['type', 'date']]), input('hasta', 'Hasta', filter.hasta, errors.to ?? errors.hasta, DATE_HELP, [['type', 'date']])]);
      const rows = (data?.rows ?? []).map(({ sale, line }) =>
        row([
          cellHtml(link(salePath(sale.id), `Folio ${sale.folio}`)),
          cell(dayText(sale.businessDate)),
          cell(BUSINESS_LABELS[sale.business]),
          cell(unitName(line)),
          cell(String(line.quantity), RIGHT),
          cellHtml(line.noDiscountReason ? state(SALE_NO_DISCOUNT_LABELS[line.noDiscountReason], 'no-cost') : state('Costo incompleto', 'no-cost')),
          cellHtml(link(saleLinkEditPath(sale.business, line.unitKey), 'Revisar enlace')),
        ]),
      );
      const unlinked = data?.unlinked ?? [];
      const unlinkedBlock = unlinked.length > 0
        ? section('sale-unlinked', 'Unidades sin enlace', table('unlinked-caption', 'Unidades del menú sin artículo enlazado', ['Producto', 'Negocio', ['Precio', 'text-right'], 'Acción'], unlinked.map((unit) => row([cell(unitName(unit)), cell(BUSINESS_LABELS[unit.business]), cell(pesos(unit.priceCents), RIGHT), cellHtml(link(saleLinkEditPath(unit.business, unit.key), 'Enlazar'))]))))
        : section('sale-unlinked', 'Unidades sin enlace', render('partials/inventory-paragraph', { text: 'Todas las unidades del menú tienen un artículo enlazado.' }));
      const query = (pageNumber: number) => `${SALES_PENDING_PATH}?${new URLSearchParams({ ...(filter.desde ? { desde: filter.desde } : {}), ...(filter.hasta ? { hasta: filter.hasta } : {}), pagina: String(pageNumber) }).toString()}`;
      return salesPage('Pendientes de ventas', context, 'sales-pending', render('pages/sales-list', {
        title: 'Pendientes',
        intro: 'Líneas de ventas vigentes que no descontaron inventario (sin enlace, sin receta vigente o con el artículo inactivo) o que quedaron con costo incompleto, por fecha del negocio. No se corrigen solas: revisa el enlace o la receta para las ventas siguientes.',
        actions: actionLink(SALES_LINKS_PATH, 'Enlaces'),
        notices: join(generalErrors(errors, ['from', 'to', 'desde', 'hasta', 'page'])),
        action: SALES_PENDING_PATH,
        filterLabel: 'Filtrar pendientes',
        filters,
        extra: unlinkedBlock,
        summary: data ? `${data.page.total === 1 ? '1 línea' : `${data.page.total} líneas`} del ${dayText(data.from)} al ${dayText(data.to)}.` : '',
        results: rows.length > 0 ? table('pending-caption', 'Líneas pendientes', ['Venta', 'Fecha', 'Negocio', 'Producto', ['Cantidad', 'text-right'], 'Motivo', 'Acción'], rows) : render('partials/empty', { text: data ? 'No hay líneas pendientes en estas fechas.' : 'Corrige las fechas para ver los pendientes.' }),
        pagination: data ? pagination(data.page, query) : none(),
      }));
    },

    /** Enlaces de las unidades de venta (RF-1): sin enlace primero; editar, quitar e historial. */
    saleLinks({ context, data, notices = [] }: { context: PageContext; data: SaleLinkListResponse; notices?: SafeHtml[] }): SafeHtml {
      const rows = data.units.map(({ unit, link: current, item, warning }) =>
        row([
          cell(unitName(unit)),
          cell(pesos(unit.priceCents), RIGHT),
          current && item ? cellHtml(link(itemPath(item.id), item.name)) : cellHtml(state('Sin enlace', 'no-cost')),
          cell(current ? quantityWithUnit(current.quantity, item?.baseUnit ?? null) : '—', RIGHT),
          cell(warning ?? (unit.available ? '' : 'No disponible en la web')),
          cellHtml(
            join([
              link(saleLinkEditPath(unit.business, unit.key), current ? 'Cambiar' : 'Enlazar'),
              ...(current
                ? [
                    link(saleLinkHistoryPath(unit.business, unit.key), 'Historial'),
                    render('partials/inventory-post-button', {
                      action: SALE_LINK_REMOVE_PATH,
                      csrfToken: context.csrfToken,
                      version: current.version,
                      hidden: join([render('partials/hidden', { name: 'negocio', value: unit.business }), render('partials/hidden', { name: 'unidad', value: unit.key })]),
                      buttonModifier: 'button--ghost',
                      buttonClass: 'mt-2 border-transparent text-maiz hover:bg-surface-high',
                      busyText: 'Quitando…',
                      label: 'Quitar',
                      name: unitName(unit),
                    }),
                  ]
                : []),
            ]),
          ),
        ]),
      );
      const tabs = (['molotes', 'birria'] as const).map((business) => (business === data.business ? render('partials/inventory-plain-item', { text: `${BUSINESS_LABELS[business]} (viendo)` }) : actionLink(linksPathFor(business), BUSINESS_LABELS[business])));
      return salesPage('Enlaces de venta', context, 'sales-links', render('pages/inventory-detail', {
        backHref: SALES_PATH,
        backLabel: 'Volver a ventas',
        eyebrow: 'Ventas',
        title: `Enlaces de ${BUSINESS_LABELS[data.business]}`,
        subtitle: data.unlinked === 1 ? '1 unidad sin enlace.' : `${data.unlinked} unidades sin enlace.`,
        actions: join(tabs),
        buttons: none(),
        notices: join(notices),
        sections: section(
          'sale-links',
          'Unidades de venta',
          join([
            render('partials/inventory-paragraph', { text: 'Cada precio del menú (pieza, orden, producto o variante) se enlaza con un Compuesto, un Intermedio o una Reventa y la cantidad que sale por unidad vendida, en la unidad base del artículo. Un cambio solo afecta a las ventas siguientes.' }),
            rows.length > 0 ? table('links-caption', 'Unidades de venta y su artículo', ['Unidad', ['Precio', 'text-right'], 'Artículo', ['Cantidad', 'text-right'], 'Aviso', 'Acciones'], rows) : render('partials/empty', { text: 'Este negocio no tiene productos con precio.' }),
          ]),
        ),
      }));
    },

    /** Alta o cambio de un enlace (RF-1); 409 si otro lo cambió mientras tanto. */
    saleLinkForm({
      context,
      unit,
      version,
      items,
      values,
      errors = {},
      notices = [],
    }: {
      context: PageContext;
      unit: SaleUnitDto;
      version: number | null;
      items: SaleLinkItemsResponse['items'];
      values: { itemId: string; quantity: string };
      errors?: Record<string, string>;
      notices?: SafeHtml[];
    }): SafeHtml {
      const title = `${version === null ? 'Enlazar' : 'Cambiar el enlace de'} ${unitName(unit)}`;
      const summary = errorSummary(errors, [
        ...(errors.itemId ? [{ name: 'itemId', label: 'Artículo' }] : []),
        ...(errors.quantity ? [{ name: 'quantity', label: 'Cantidad por unidad vendida' }] : []),
      ]);
      const itemLabel = (item: SaleLinkItemsResponse['items'][number]) => `${item.name} (${item.kind === 'parent' ? 'padre, ' : ''}${TYPE_LABELS[item.type] ?? item.type}${item.baseUnit ? `, ${item.baseUnit}` : ''})`;
      return salesPage(title, context, 'sales-links', render('pages/inventory-simple-form', {
        backHref: linksPathFor(unit.business),
        backLabel: 'Volver a enlaces',
        title,
        notices: join([...(summary ? [summary] : []), ...notices, ...generalErrors(errors, ['itemId', 'quantity', 'version'])]),
        before: render('partials/inventory-paragraph', { text: `Precio vigente: ${pesos(unit.priceCents)}. Si eliges un artículo padre, el cajero elige la variante al vender. La cantidad va en la unidad base del artículo (por ejemplo, 3 pza para una orden de 3).` }),
        formId: 'sale-link-form',
        action: SALE_LINK_EDIT_PATH,
        csrfToken: context.csrfToken,
        hidden: join([render('partials/hidden', { name: 'negocio', value: unit.business }), render('partials/hidden', { name: 'unidad', value: unit.key }), render('partials/hidden', { name: 'version', value: version === null ? '' : String(version) })]),
        fields: join([
          select('itemId', 'Artículo', [option('', 'Elige un artículo', values.itemId), ...items.map((item) => option(String(item.id), itemLabel(item), values.itemId))], errors.itemId, items.length === 0 ? 'No hay Compuestos, Intermedios ni Reventas activos: créalos en Inventario.' : null),
          input('quantity', 'Cantidad por unidad vendida', values.quantity, errors.quantity, 'Mayor que 0, hasta 3 decimales.', [['inputmode', 'decimal'], ['required', true]]),
        ]),
        buttons: render('partials/submit', { value: 'save', label: 'Guardar enlace' }),
      }));
    },

    /** Historial de un enlace (RF-1, CA-5): quién, cuándo, antes y después. */
    saleLinkHistory({ context, data }: { context: PageContext; data: SaleLinkHistoryResponse }): SafeHtml {
      const name = data.unit ? unitName(data.unit) : (data.changes[0]?.unitLabel ?? data.unitKey);
      const side = (item: string | null, quantity: string | null) => (item === null ? '—' : `${item}${quantity === null ? '' : ` × ${quantityWithUnit(quantity, null)}`}`);
      const rows = data.changes.map((change) => row([cell(displayDate(change.at)), cell(change.author), cell(ACTION_LABELS[change.action] ?? change.action), cell(side(change.itemBefore, change.quantityBefore)), cell(side(change.itemAfter, change.quantityAfter))]));
      return salesPage(`Historial de ${name}`, context, 'sales-links', render('pages/inventory-detail', {
        backHref: data.unit ? linksPathFor(data.unit.business) : SALES_LINKS_PATH,
        backLabel: 'Volver a enlaces',
        eyebrow: 'Ventas',
        title: `Historial de ${name}`,
        subtitle: data.unit ? '' : 'Esta unidad ya no está en el menú.',
        actions: data.unit ? actionLink(saleLinkEditPath(data.unit.business, data.unitKey), 'Cambiar el enlace') : none(),
        buttons: none(),
        notices: none(),
        sections: section('link-history', 'Cambios', rows.length > 0 ? table('history-caption', 'Cambios del enlace, del más reciente al más antiguo', ['Cuándo', 'Quién', 'Acción', 'Antes', 'Después'], rows) : render('partials/empty', { text: 'Esta unidad nunca tuvo enlace.' })),
      }));
    },
  };
}

export type SalesViews = ReturnType<typeof createSalesViews>;
