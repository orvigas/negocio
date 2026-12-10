import {
  CASH_ANNEX_LABELS,
  CASH_COUNT_MODE_LABELS,
  CASH_METHOD_CASH,
  CASH_METHOD_NAME_MAX,
  CASH_MOVEMENT_TYPE_LABELS,
  pesos,
  type CashCutDetailDto,
  type CashCutListResponse,
  type CashCutXResponse,
  type CashFloatResponse,
  type CashMovementDto,
  type CashOutOfCutResponse,
  type CashSessionManagerDto,
  type PaymentMethodDto,
  type PaymentMethodHistoryResponse,
  type PaymentMethodListResponse,
  type PublicBusinessId,
} from '@restaurante/contracts';
import type { Renderer, SafeHtml } from '@restaurante/web';

import type { NoticeOptions, PageContext, PageOptions } from './index.ts';
import { dayText } from './inventory-kardex.ts';
import { salePath } from './sales.ts';

/**
 * Gestión de la caja en el admin (REQ-F-057, PR 2; solo Administrador y Gerente): corte X de la sesión abierta,
 * historial y detalle de los Z con su anexo, «Fuera de corte», catálogo de formas de pago y fondo sugerido. Reutiliza
 * los patrones del admin (tablas con `caption` y `th`, formularios POST con redirección 303, sin JavaScript). La
 * apertura, los movimientos y el Z ciego del Cajero son pantallas del PR 3 (diseño aprobado en Stitch). Las
 * diferencias llevan texto («Sobrante», «Faltante», «Cuadra»), no solo color.
 */

export const CASH_PATH = '/caja';
export const CASH_X_PATH = `${CASH_PATH}/corte-x`;
export const CASH_CUTS_PATH = `${CASH_PATH}/cortes`;
export const CASH_OUT_OF_CUT_PATH = `${CASH_PATH}/fuera-de-corte`;
export const CASH_METHODS_PATH = `${CASH_PATH}/formas-de-pago`;
export const CASH_FLOAT_PATH = `${CASH_PATH}/fondo`;
export const cashCutPath = (sessionId: number): string => `${CASH_CUTS_PATH}/${sessionId}`;
export const cashMethodPath = (code: string): string => `${CASH_METHODS_PATH}/${encodeURIComponent(code)}`;
export const cashMethodEditPath = (code: string): string => `${cashMethodPath(code)}/editar`;
export const cashMethodHistoryPath = (code: string): string => `${cashMethodPath(code)}/historial`;

const BUSINESS_LABELS: Readonly<Record<PublicBusinessId, string>> = Object.freeze({ molotes: 'Molotes', birria: 'Birria El Muñeco' });
const STATUS_LABELS: Readonly<Record<string, string>> = Object.freeze({ vigente: 'Vigente', anulada: 'Anulada' });
/** Modos que se eligen en el catálogo (D-T2-5): «Por denominaciones» es solo de Efectivo. */
const SELECTABLE_MODES = ['importe', 'sin_conteo'] as const;

/** Diferencia con texto: positiva es sobrante; negativa, faltante (no solo color). */
export const differenceText = (cents: number | null): string => (cents === null ? 'Sin conteo' : cents === 0 ? 'Cuadra' : cents > 0 ? `Sobrante ${pesos(cents)}` : `Faltante ${pesos(-cents)}`);
const denominationText = (line: { kind: string; denominationCents: number | null }): string =>
  line.kind === 'otras' || line.denominationCents === null ? 'Otras monedas' : `${line.kind === 'billete' ? 'Billete' : 'Moneda'} de ${pesos(line.denominationCents)}`;

export interface PaymentMethodFormValues {
  name: string;
  countMode: string;
  active: string;
}

interface CashViewHelpers {
  render: Renderer['render'];
  join: Renderer['join'];
  attrs: (entries: [string, string | number | boolean | undefined][]) => SafeHtml;
  page: (options: PageOptions) => SafeHtml;
  notice: (options: NoticeOptions) => SafeHtml;
  errorSummary: (errors: Record<string, string>, fields: readonly { name: string; label: string }[]) => SafeHtml | null;
  fieldId: (name: string) => string;
  displayDate: (iso: string | null) => string;
}

export function createCashViews({ render, join, attrs, page, notice, errorSummary, fieldId, displayDate }: CashViewHelpers) {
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
  const dataRows = (entries: [string, string][]) => render('partials/recipe-summary', { rows: join(entries.map(([term, value]) => render('partials/inventory-data-row', { term, value }))) });
  const section = (id: string, title: string, content: SafeHtml) => render('partials/inventory-section', { id, title, content });
  const paragraph = (text: string) => render('partials/inventory-paragraph', { text });
  const empty = (text: string) => render('partials/empty', { text });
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
  const input = (name: string, label: string, value: string, error: string | undefined, help: string | null, extra: [string, string | number | boolean | undefined][] = []) => {
    const field = describe(name, help, error);
    return render('partials/field-input', { ...field, label, optional: '', span: '', value, attrs: attrs([...extra, ...field.aria]) });
  };
  const select = (name: string, label: string, options: SafeHtml[], error: string | undefined, help: string | null = null) => {
    const field = describe(name, help, error);
    return render('partials/field-select', { ...field, label, span: '', attrs: attrs(field.aria), options: join(options) });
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
  const cashPage = (title: string, context: PageContext, sectionName: PageOptions['section'], body: SafeHtml) => page({ title, context, section: sectionName, body });

  const sessionFacts = (session: CashSessionManagerDto): [string, string][] => [
    ['Fecha del negocio', dayText(session.businessDate)],
    ['Abierta', `${displayDate(session.openedAt)} por ${session.openedBy}`],
    ...(session.closedAt ? ([['Cerrada', `${displayDate(session.closedAt)} por ${session.closedBy ?? ''}`]] as [string, string][]) : []),
    ['Fondo contado', pesos(session.floatCents)],
    ['Fondo sugerido', pesos(session.suggestedFloatCents)],
    ['Diferencia del fondo', differenceText(session.floatCents - session.suggestedFloatCents)],
    ...(session.openNote ? ([['Nota de la apertura', session.openNote]] as [string, string][]) : []),
  ];
  const figureFacts = (figures: CashCutXResponse['figures']): [string, string][] => [
    ['Ventas', String(figures.saleCount)],
    ['Ventas anuladas', `${figures.cancelledCount} por ${pesos(figures.cancelledCents)}`],
    ['Entradas de efectivo', pesos(figures.entriesCents)],
    ['Retiros de efectivo', pesos(figures.withdrawalsCents)],
    ['Pagos de propinas', pesos(figures.tipPayoutsCents)],
  ];
  const linesTable = (id: string, caption: string, lines: CashCutXResponse['figures']['lines'], counted: boolean) =>
    table(
      id,
      caption,
      ['Forma de pago', 'Conteo', ['Ventas', 'text-right'], ['Propinas', 'text-right'], ['Esperado', 'text-right'], ...(counted ? [['Contado', 'text-right'] as [string, string], 'Diferencia'] : [])],
      lines.map((line) =>
        row([
          cell(line.methodName),
          cell(CASH_COUNT_MODE_LABELS[line.countMode]),
          cell(pesos(line.salesCents), RIGHT),
          cell(pesos(line.tipsCents), RIGHT),
          cell(pesos(line.expectedCents), RIGHT),
          ...(counted ? [cell(line.countedCents === null ? '—' : pesos(line.countedCents), RIGHT), cell(differenceText(line.differenceCents))] : []),
        ]),
      ),
    );
  // CA-T2-12: el desglose por negocio y por cajero suma el total del corte.
  const breakdownTable = (id: string, breakdown: CashCutXResponse['figures']['breakdown']) =>
    breakdown.length > 0
      ? table(
          id,
          'Desglose por negocio, cajero y forma de pago',
          ['Negocio', 'Cajero', 'Forma de pago', ['Ventas', 'text-right'], ['Propinas', 'text-right'], ['Núm. de ventas', 'text-right']],
          breakdown.map((entry) => row([cell(BUSINESS_LABELS[entry.business]), cell(entry.author), cell(entry.methodName), cell(pesos(entry.salesCents), RIGHT), cell(pesos(entry.tipsCents), RIGHT), cell(String(entry.saleCount), RIGHT)])),
        )
      : empty('Sin ventas vigentes en esta caja.');
  const movementsTable = (id: string, movements: readonly CashMovementDto[]) =>
    movements.length > 0
      ? table(id, 'Movimientos de efectivo', ['Hora', 'Tipo', ['Importe', 'text-right'], 'Motivo', 'Quién'], movements.map((movement) => row([cell(displayDate(movement.at)), cell(CASH_MOVEMENT_TYPE_LABELS[movement.type]), cell(pesos(movement.amountCents), RIGHT), cell(movement.reason), cell(movement.author)])))
      : empty('Sin entradas, retiros ni pagos de propinas.');
  const countTable = (id: string, caption: string, lines: CashSessionManagerDto['openCount']) =>
    table(id, caption, ['Denominación', ['Piezas', 'text-right'], ['Importe', 'text-right']], lines.filter((line) => line.amountCents > 0).map((line) => row([cell(denominationText(line)), cell(line.kind === 'otras' ? '—' : String(line.pieces), RIGHT), cell(pesos(line.amountCents), RIGHT)])));
  return {
    /** Corte X (RF-T2-8): lectura de la sesión abierta, sin cerrarla; o el aviso de que la caja está cerrada. */
    cashCutX({ context, data, staleSince }: { context: PageContext; data: CashCutXResponse | null; staleSince: string | null }): SafeHtml {
      const title = 'Corte X';
      if (!data) {
        return cashPage(title, context, 'cash', render('pages/inventory-detail', {
          backHref: CASH_CUTS_PATH,
          backLabel: 'Ver los cortes Z',
          eyebrow: 'Caja',
          title,
          subtitle: 'La caja está cerrada.',
          actions: none(),
          buttons: none(),
          notices: none(),
          sections: section('cash-closed', 'Sin caja abierta', paragraph('El corte X es una lectura de la caja abierta. Cuando alguien abra la caja, aquí verás lo esperado por forma de pago.')),
        }));
      }
      const { session, figures, movements } = data;
      const notices = staleSince ? [notice({ tone: 'warning', title: `Caja abierta desde el ${dayText(staleSince)}: haz el corte.`, paragraphs: ['Se sigue vendiendo en esta caja hasta que alguien confirme su corte Z.'] })] : [];
      return cashPage(title, context, 'cash', render('pages/inventory-detail', {
        backHref: CASH_CUTS_PATH,
        backLabel: 'Ver los cortes Z',
        eyebrow: 'Caja',
        title,
        subtitle: `Caja abierta el ${dayText(session.businessDate)}. Es una lectura: no cierra la caja.`,
        actions: none(),
        buttons: none(),
        notices: join(notices),
        sections: join([
          section('cash-x-lines', 'Formas de pago', linesTable('cash-x-lines-caption', 'Esperado por forma de pago', figures.lines, false)),
          section('cash-x-figures', 'Resumen', dataRows([...figureFacts(figures)])),
          section('cash-x-breakdown', 'Desglose', breakdownTable('cash-x-breakdown-caption', figures.breakdown)),
          section('cash-x-movements', 'Movimientos', movementsTable('cash-x-movements-caption', movements)),
          section('cash-x-session', 'Apertura', join([dataRows(sessionFacts(session)), countTable('cash-x-count-caption', 'Fondo contado por denominación', session.openCount)])),
        ]),
      }));
    },

    /** Historial de cortes Z (RF-T2-10), del más reciente al más antiguo. */
    cashCuts({ context, data }: { context: PageContext; data: CashCutListResponse }): SafeHtml {
      const rows = data.cuts.map((cut) =>
        row([
          cellHtml(link(cashCutPath(cut.sessionId), `Corte del ${dayText(cut.businessDate)}`)),
          cell(`${displayDate(cut.openedAt)} (${cut.openedBy})`),
          cell(`${displayDate(cut.closedAt)} (${cut.closedBy})`),
          cell(String(cut.saleCount), RIGHT),
          cell(cut.differences.map((entry) => `${entry.methodName}: ${differenceText(entry.differenceCents)}`).join(' · ') || '—'),
        ]),
      );
      return cashPage('Cortes Z', context, 'cash-cuts', render('pages/inventory-detail', {
        backHref: CASH_X_PATH,
        backLabel: 'Volver al corte X',
        eyebrow: 'Caja',
        title: 'Cortes Z',
        subtitle: data.page.total === 1 ? '1 corte.' : `${data.page.total} cortes.`,
        actions: none(),
        buttons: none(),
        notices: none(),
        sections: join([
          section(
            'cash-cuts',
            'Historial',
            rows.length > 0 ? table('cash-cuts-caption', 'Cortes Z, del más reciente al más antiguo', ['Corte', 'Apertura', 'Cierre', ['Ventas', 'text-right'], 'Diferencias'], rows) : empty('Todavía no hay cortes Z.'),
          ),
          pagination(data.page, (pageNumber) => `${CASH_CUTS_PATH}?${new URLSearchParams({ pagina: String(pageNumber) }).toString()}`),
        ]),
      }));
    },

    /** Detalle de un Z (RF-T2-10): copia fija, conteo, movimientos, desglose y anexo con el esperado recalculado. */
    cashCutDetail({ context, data }: { context: PageContext; data: CashCutDetailDto }): SafeHtml {
      const { session, cut, movements, annex } = data;
      const title = `Corte Z del ${dayText(session.businessDate)}`;
      const annexBlock =
        annex.entries.length > 0
          ? join([
              paragraph('El corte no cambia: aquí se ve el esperado recalculado con estos ajustes.'),
              table(
                'cash-annex-caption',
                'Ventas anuladas o registradas después del corte',
                ['Cuándo', 'Ajuste', 'Venta', 'Negocio', ['Total', 'text-right'], 'Estado', 'Quién'],
                annex.entries.map((entry) =>
                  row([
                    cell(displayDate(entry.at)),
                    cell(CASH_ANNEX_LABELS[entry.kind]),
                    cellHtml(link(salePath(entry.sale.id), `Folio ${entry.sale.folio}`)),
                    cell(BUSINESS_LABELS[entry.sale.business]),
                    cell(pesos(entry.sale.totalCents), RIGHT),
                    cell(STATUS_LABELS[entry.sale.status] ?? entry.sale.status),
                    cell(entry.author),
                  ]),
                ),
              ),
              table(
                'cash-annex-lines-caption',
                'Esperado recalculado por forma de pago',
                ['Forma de pago', ['Esperado en el corte', 'text-right'], ['Cambio', 'text-right'], ['Esperado recalculado', 'text-right']],
                annex.lines.map((line) => row([cell(line.methodName), cell(pesos(line.expectedCents), RIGHT), cell(pesos(line.deltaCents), RIGHT), cell(pesos(line.recalculatedCents), RIGHT)])),
              ),
            ])
          : paragraph('Sin ajustes posteriores al corte.');
      return cashPage(title, context, 'cash-cuts', render('pages/inventory-detail', {
        backHref: CASH_CUTS_PATH,
        backLabel: 'Volver a los cortes Z',
        eyebrow: 'Caja',
        title,
        subtitle: `Cerrado el ${displayDate(cut.closedAt)} por ${cut.closedBy}.`,
        actions: none(),
        buttons: none(),
        notices: none(),
        sections: join([
          section('cash-cut-lines', 'Contado y diferencias', linesTable('cash-cut-lines-caption', 'Esperado, contado y diferencia por forma de pago', cut.lines, true)),
          section('cash-cut-figures', 'Resumen', dataRows(figureFacts(cut))),
          section('cash-cut-count', 'Efectivo contado', countTable('cash-cut-count-caption', 'Efectivo contado por denominación', cut.count)),
          section('cash-cut-breakdown', 'Desglose', breakdownTable('cash-cut-breakdown-caption', cut.breakdown)),
          section('cash-cut-movements', 'Movimientos', movementsTable('cash-cut-movements-caption', movements)),
          section('cash-cut-annex', 'Ajustes posteriores al corte', annexBlock),
          section('cash-cut-session', 'Apertura', join([dataRows(sessionFacts(session)), countTable('cash-cut-open-caption', 'Fondo contado por denominación', session.openCount)])),
        ]),
      }));
    },

    /** «Fuera de corte» (PC-8): capturas diferidas que no caen en ninguna caja. */
    cashOutOfCut({ context, data }: { context: PageContext; data: CashOutOfCutResponse }): SafeHtml {
      const rows = data.sales.map((sale) =>
        row([cellHtml(link(salePath(sale.id), `Folio ${sale.folio}`)), cell(displayDate(sale.soldAt)), cell(BUSINESS_LABELS[sale.business]), cell(pesos(sale.totalCents), RIGHT), cell(sale.author), cell(STATUS_LABELS[sale.status] ?? sale.status)]),
      );
      return cashPage('Fuera de corte', context, 'cash-out-of-cut', render('pages/inventory-detail', {
        backHref: CASH_X_PATH,
        backLabel: 'Volver al corte X',
        eyebrow: 'Caja',
        title: 'Fuera de corte',
        subtitle: data.page.total === 1 ? '1 venta.' : `${data.page.total} ventas.`,
        actions: none(),
        buttons: none(),
        notices: none(),
        sections: join([
          section(
            'cash-out-of-cut',
            'Ventas sin caja',
            join([
              paragraph('Ventas capturadas con otra fecha cuya hora no cae en ninguna caja: no están en ningún corte.'),
              rows.length > 0 ? table('cash-out-caption', 'Ventas fuera de corte', ['Venta', 'Hora de la venta', 'Negocio', ['Total', 'text-right'], 'Registró', 'Estado'], rows) : empty('No hay ventas fuera de corte.'),
            ]),
          ),
          pagination(data.page, (pageNumber) => `${CASH_OUT_OF_CUT_PATH}?${new URLSearchParams({ pagina: String(pageNumber) }).toString()}`),
        ]),
      }));
    },

    /** Catálogo de formas de pago (RF-T2-1) con el alta. Ninguna se borra; Efectivo no se desactiva. */
    paymentMethods({ context, data, values, errors = {}, notices = [] }: { context: PageContext; data: PaymentMethodListResponse; values: { name: string; countMode: string }; errors?: Record<string, string>; notices?: SafeHtml[] }): SafeHtml {
      const activeCount = data.methods.filter((method) => method.active).length;
      const rows = data.methods.map((method) =>
        row([
          cell(method.name),
          cell(CASH_COUNT_MODE_LABELS[method.countMode]),
          cell(method.active ? 'Activa' : 'Inactiva'),
          cell(displayDate(method.updatedAt)),
          cellHtml(render('partials/cash-links', { links: join([link(cashMethodEditPath(method.code), method.code === CASH_METHOD_CASH ? `Renombrar ${method.name}` : `Editar ${method.name}`), link(cashMethodHistoryPath(method.code), `Historial de ${method.name}`)]) })),
        ]),
      );
      const summary = errorSummary(errors, [...(errors.name ? [{ name: 'name', label: 'Nombre' }] : []), ...(errors.countMode ? [{ name: 'countMode', label: 'Conteo en el corte' }] : [])]);
      const form = join([
        render('partials/hidden', { name: '_csrf', value: context.csrfToken }),
        render('partials/fieldset', {
          legend: 'Nueva forma de pago',
          intro: none(),
          fields: join([
            input('name', 'Nombre', values.name, errors.name, `Único, máximo ${CASH_METHOD_NAME_MAX} caracteres.`, [['maxlength', CASH_METHOD_NAME_MAX], ['required', true], ['autocomplete', 'off']]),
            select('countMode', 'Conteo en el corte', SELECTABLE_MODES.map((mode) => option(mode, CASH_COUNT_MODE_LABELS[mode], values.countMode)), errors.countMode, '«Por importe»: se captura el total en el corte Z. «Sin conteo»: no se cuenta.'),
          ]),
        }),
        render('partials/submit', { value: 'create', label: 'Agregar forma de pago' }),
      ]);
      return cashPage('Formas de pago', context, 'cash-methods', render('pages/inventory-detail', {
        backHref: CASH_X_PATH,
        backLabel: 'Volver al corte X',
        eyebrow: 'Caja',
        title: 'Formas de pago',
        subtitle: `${activeCount} de ${data.maxActive} activas como máximo.`,
        actions: none(),
        buttons: none(),
        notices: join([...(summary ? [summary] : []), ...notices, ...generalErrors(errors, ['name', 'countMode'])]),
        sections: join([
          section('cash-methods', 'Catálogo', rows.length > 0 ? table('cash-methods-caption', 'Formas de pago, en el orden del punto de venta', ['Nombre', 'Conteo en el corte', 'Estado', 'Último cambio', 'Acciones'], rows) : empty('Sin formas de pago.')),
          section('cash-method-new', 'Agregar', render('partials/cash-form', { action: CASH_METHODS_PATH, content: form })),
        ]),
      }));
    },

    /** Renombrar, cambiar el conteo o activar/desactivar una forma (con su versión; 409 si otro la cambió). */
    paymentMethodForm({ context, method, values, errors = {}, notices = [] }: { context: PageContext; method: PaymentMethodDto; values: PaymentMethodFormValues; errors?: Record<string, string>; notices?: SafeHtml[] }): SafeHtml {
      const isCash = method.code === CASH_METHOD_CASH;
      const title = `Editar ${method.name}`;
      const summary = errorSummary(errors, [
        ...(errors.name ? [{ name: 'name', label: 'Nombre' }] : []),
        ...(errors.countMode ? [{ name: 'countMode', label: 'Conteo en el corte' }] : []),
        ...(errors.active ? [{ name: 'active', label: 'Estado' }] : []),
      ]);
      return cashPage(title, context, 'cash-methods', render('pages/inventory-simple-form', {
        backHref: CASH_METHODS_PATH,
        backLabel: 'Volver a formas de pago',
        title,
        notices: join([...(summary ? [summary] : []), ...notices, ...generalErrors(errors, ['name', 'countMode', 'active', 'version'])]),
        before: paragraph(isCash ? 'Efectivo se cuenta por denominaciones y no se puede desactivar: solo se puede renombrar.' : 'Una forma inactiva deja de ofrecerse en el punto de venta, pero sigue en los cortes que ya la tenían. Ninguna forma se borra.'),
        formId: 'cash-method-form',
        action: cashMethodPath(method.code),
        csrfToken: context.csrfToken,
        hidden: render('partials/hidden', { name: 'version', value: String(method.version) }),
        fields: join([
          input('name', 'Nombre', values.name, errors.name, `Único, máximo ${CASH_METHOD_NAME_MAX} caracteres.`, [['maxlength', CASH_METHOD_NAME_MAX], ['required', true], ['autocomplete', 'off']]),
          ...(isCash
            ? []
            : [
                select('countMode', 'Conteo en el corte', SELECTABLE_MODES.map((mode) => option(mode, CASH_COUNT_MODE_LABELS[mode], values.countMode)), errors.countMode),
                select('active', 'Estado', [option('1', 'Activa', values.active), option('0', 'Inactiva', values.active)], errors.active),
              ]),
        ]),
        buttons: render('partials/submit', { value: 'save', label: 'Guardar cambios' }),
      }));
    },

    /** Historial de una forma de pago: quién, cuándo, antes y después. */
    paymentMethodHistory({ context, data }: { context: PageContext; data: PaymentMethodHistoryResponse }): SafeHtml {
      const side = (name: string | null, mode: string | null, active: boolean | null) =>
        name === null ? '—' : `${name} · ${mode ? (CASH_COUNT_MODE_LABELS[mode as keyof typeof CASH_COUNT_MODE_LABELS] ?? mode) : '—'} · ${active === null ? '—' : active ? 'Activa' : 'Inactiva'}`;
      const rows = data.changes.map((change) => row([cell(displayDate(change.at)), cell(change.author), cell(change.action === 'crear' ? 'Alta' : 'Cambio'), cell(side(change.nameBefore, change.modeBefore, change.activeBefore)), cell(side(change.nameAfter, change.modeAfter, change.activeAfter))]));
      return cashPage(`Historial de ${data.method.name}`, context, 'cash-methods', render('pages/inventory-detail', {
        backHref: CASH_METHODS_PATH,
        backLabel: 'Volver a formas de pago',
        eyebrow: 'Caja',
        title: `Historial de ${data.method.name}`,
        subtitle: '',
        actions: actionLink(cashMethodEditPath(data.method.code), 'Editar'),
        buttons: none(),
        notices: none(),
        sections: section('cash-method-history', 'Cambios', rows.length > 0 ? table('cash-method-history-caption', 'Cambios, del más reciente al más antiguo', ['Cuándo', 'Quién', 'Acción', 'Antes', 'Después'], rows) : empty('Esta forma viene del catálogo inicial y no ha cambiado.')),
      }));
    },

    /** Fondo sugerido (RF-T2-2) con su historial. */
    cashFloat({ context, data, value, errors = {}, notices = [] }: { context: PageContext; data: CashFloatResponse; value: string; errors?: Record<string, string>; notices?: SafeHtml[] }): SafeHtml {
      const summary = errorSummary(errors, errors.amountCents ? [{ name: 'amountCents', label: 'Fondo sugerido' }] : []);
      const rows = data.changes.map((change) => row([cell(displayDate(change.at)), cell(change.author), cell(pesos(change.beforeCents), RIGHT), cell(pesos(change.afterCents), RIGHT)]));
      const form = join([
        render('partials/hidden', { name: '_csrf', value: context.csrfToken }),
        render('partials/hidden', { name: 'version', value: String(data.setting.version) }),
        render('partials/fieldset', {
          legend: 'Cambiar el fondo sugerido',
          intro: none(),
          fields: input('amountCents', 'Fondo sugerido (pesos)', value, errors.amountCents, 'El efectivo con el que se abre la caja, por ejemplo 1000 o 1000.50. Si al abrir se cuenta otro importe, se pide una nota.', [['inputmode', 'decimal'], ['autocomplete', 'off'], ['required', true]]),
        }),
        render('partials/submit', { value: 'save', label: 'Guardar fondo' }),
      ]);
      return cashPage('Fondo sugerido', context, 'cash-float', render('pages/inventory-detail', {
        backHref: CASH_X_PATH,
        backLabel: 'Volver al corte X',
        eyebrow: 'Caja',
        title: 'Fondo sugerido',
        subtitle: `Vigente: ${pesos(data.setting.suggestedFloatCents)}.`,
        actions: none(),
        buttons: none(),
        notices: join([...(summary ? [summary] : []), ...notices, ...generalErrors(errors, ['amountCents', 'version'])]),
        sections: join([
          section('cash-float-form', 'Fondo', render('partials/cash-form', { action: CASH_FLOAT_PATH, content: form })),
          section('cash-float-history', 'Historial', rows.length > 0 ? table('cash-float-history-caption', 'Cambios del fondo sugerido', ['Cuándo', 'Quién', ['Antes', 'text-right'], ['Después', 'text-right']], rows) : empty('El fondo sugerido no ha cambiado.')),
        ]),
      }));
    },
  };
}

export type CashViews = ReturnType<typeof createCashViews>;
