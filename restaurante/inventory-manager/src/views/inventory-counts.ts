import type { InventoryCount, InventoryCountDetailResponse, InventoryCountListResponse, InventoryCountSheetResponse } from '@restaurante/contracts';
import type { Renderer, SafeHtml } from '@restaurante/web';

import type { PageContext, PageOptions } from './index.ts';
import { trimDecimal } from './inventory.ts';
import { documentPath, quantityWithUnit } from './inventory-kardex.ts';

/**
 * Conteos físicos en el admin (REQ-F-052, T4, RF-T4-4, RN-T4-4 y DT-T4-1): solo administradores y gerentes
 * (Cocina no los ve en la navegación y recibe 403; CA-18). Sin JavaScript obligatorio:
 *
 * - Lista de conteos y «Abrir conteo» (por categoría o de todo el inventario; uno abierto a la vez).
 * - Captura de 50 en 50 artículos: junto a cada uno, su existencia de ahora (el conteo no es ciego). Dejar la
 *   cantidad vacía quita la captura.
 * - Revisión: cada diferencia con su motivo (y nota con «Otro»); «Aplicar conteo» la confirma y genera el
 *   documento Conteo en el Kardex. Cancelar pide confirmación. Un conteo cerrado ya no se modifica.
 *
 * Sistema visual del admin (PV-8): reutiliza los parciales del Kardex. Errores por línea con texto y foco.
 */

export const COUNTS_PATH = '/inventario/conteos';
export const NEW_COUNT_PATH = `${COUNTS_PATH}/nuevo`;
export const countPath = (id: number): string => `${COUNTS_PATH}/${id}`;
export const countCapturePath = (id: number): string => `${countPath(id)}/captura`;
export const countReviewPath = (id: number): string => `${countPath(id)}/revisar`;
export const countCancelPath = (id: number): string => `${countPath(id)}/cancelar`;

/** Motivos de una diferencia (P-T4-2), con texto. */
export const COUNT_REASON_LABELS: Readonly<Record<string, string>> = Object.freeze({
  consumo_no_registrado: 'Consumo no registrado',
  merma_no_registrada: 'Merma no registrada',
  error_captura: 'Error de captura',
  otro: 'Otro',
});
const COUNT_STATUS_LABELS: Readonly<Record<string, string>> = Object.freeze({ abierto: 'Abierto', aplicado: 'Aplicado', cancelado: 'Cancelado' });
export const countStatusLabel = (status: string): string => COUNT_STATUS_LABELS[status] ?? status;

export interface CaptureRowValues {
  itemId: string;
  quantity: string;
  unit: string;
}
export interface ReviewRowValues {
  reason: string;
  note: string;
}

interface CountViewHelpers {
  render: Renderer['render'];
  join: Renderer['join'];
  attrs: (entries: [string, string | number | boolean | undefined][]) => SafeHtml;
  page: (options: PageOptions) => SafeHtml;
  errorSummary: (errors: Record<string, string>, fields: readonly { name: string; label: string; target?: string }[]) => SafeHtml | null;
  fieldId: (name: string) => string;
  displayDate: (iso: string | null) => string;
}

const scopeText = (count: InventoryCount): string => (count.category ? `Categoría ${count.category.name}` : 'Todo el inventario');
const signedQuantity = (quantity: string, unit: string | null): string => `${quantity.startsWith('-') || /^0+\.0+$/.test(quantity) ? '' : '+'}${quantityWithUnit(quantity, unit)}`;
const PART_LABELS: Readonly<Record<string, string>> = Object.freeze({ item: 'artículo', quantity: 'cantidad contada', unit: 'unidad', reason: 'motivo', note: 'nota' });

export function createCountViews({ render, join, attrs, page, errorSummary, fieldId, displayDate }: CountViewHelpers) {
  const none = () => join([]);
  const option = (value: string, label: string, current: string) => render('partials/option', { value, label, selected: value === current ? render('partials/selected') : none() });
  const hidden = (name: string, value: string) => render('partials/hidden', { name, value });
  const dataRow = (term: string, value: string) => render('partials/inventory-data-row', { term, value });
  const section = (id: string, title: string, content: SafeHtml) => render('partials/inventory-section', { id, title, content });
  const actionLink = (href: string, label: string) => render('partials/action-link', { href, label });
  const cell = (text: string, align = '') => render('partials/recipe-cell', { text, align });
  const cellHtml = (content: SafeHtml, align = '') => render('partials/recipe-cell-html', { content, align });
  const headCell = (content: SafeHtml) => render('partials/recipe-cell-head', { content });
  const link = (href: string, text: string) => render('partials/recipe-link', { href, text });
  const row = (cells: SafeHtml[]) => render('partials/recipe-row', { cells: join(cells) });
  const head = (labels: readonly (string | [string, string])[]) => join(labels.map((entry) => (typeof entry === 'string' ? render('partials/recipe-th', { label: entry, align: '' }) : render('partials/recipe-th', { label: entry[0], align: entry[1] }))));
  const table = (captionId: string, caption: string, labels: readonly (string | [string, string])[], rows: SafeHtml[]) => render('partials/recipe-table', { captionId, caption, head: head(labels), rows: join(rows) });
  const countPage = (title: string, context: PageContext, body: SafeHtml) => page({ title, context, section: 'inventory-counts', body });
  const name = (text: string) => render('partials/recipe-ingredient', { name: text, flag: none() });

  function describe(field: string, help: string | null, error: string | undefined) {
    const id = fieldId(field);
    const describedBy = [help ? `${id}-help` : undefined, error ? `${id}-error` : undefined].filter(Boolean).join(' ');
    return {
      id,
      name: field,
      help: help ? render('partials/field-help', { id: `${id}-help`, text: help }) : none(),
      error: error ? render('partials/field-error', { id: `${id}-error`, message: error }) : none(),
      aria: [
        ['aria-invalid', error ? 'true' : undefined],
        ['aria-describedby', describedBy || undefined],
      ] as [string, string | undefined][],
    };
  }

  /**
   * Resumen de errores con un enlace a cada campo de cada línea (`lines.N.parte`). El error del artículo
   * (`lines.N.item`) no tiene control propio: enlaza al control junto al que se muestra (REQ-F-055, R-4).
   */
  function summaryOf(errors: Record<string, string>, labelOf: (index: number) => string, itemTarget: 'reason' | 'quantity' = 'quantity'): SafeHtml | null {
    return errorSummary(
      errors,
      Object.keys(errors).flatMap((key) => {
        if (key === 'categoryId') return [{ name: key, label: 'Categoría' }];
        if (key === 'lines') return [{ name: key, label: 'Líneas' }];
        const match = /^lines\.(\d+)\.(\w+)$/.exec(key);
        if (!match) return [];
        const label = `${labelOf(Number(match[1]))}, ${PART_LABELS[match[2] ?? ''] ?? match[2]}`;
        return [match[2] === 'item' ? { name: key, label, target: `lines.${match[1]}.${itemTarget}` } : { name: key, label }];
      }),
    );
  }

  /** Mensajes de un control: primero el del artículo de su línea (si lo hay) y después el suyo. */
  const lineError = (errors: Record<string, string>, slot: number, part: string): string | undefined => [errors[`lines.${slot}.item`], errors[`lines.${slot}.${part}`]].filter(Boolean).join(' ') || undefined;

  /**
   * DT-5 (REQ-F-055): al volver a pintar la captura, la hoja puede haber perdido artículos (p. ej. uno que se
   * inactivó). Lo escrito y los errores se emparejan por artículo, no por posición; el error de un artículo
   * que ya no está en la hoja va al resumen como texto, sin enlace.
   */
  function captureByItem(entries: InventoryCountSheetResponse['entries'], values: CaptureRowValues[] | undefined, errors: Record<string, string>) {
    const sent = new Map((values ?? []).map((row) => [row.itemId, row]));
    const sentOf = (itemId: number): CaptureRowValues | undefined => sent.get(String(itemId));
    if (!values) return { sentOf, errors };
    const slotOf = new Map(entries.map((entry, slot) => [String(entry.item.id), slot]));
    const shown: Record<string, string> = {};
    let gone = 0;
    for (const [key, message] of Object.entries(errors)) {
      const match = /^lines\.(\d+)\.(\w+)$/.exec(key);
      if (!match) {
        shown[key] = message;
        continue;
      }
      const slot = slotOf.get(values[Number(match[1])]?.itemId ?? '');
      if (slot === undefined) shown[`gone.${(gone += 1)}`] = `Un artículo que ya no está en esta página: ${message}`;
      else shown[`lines.${slot}.${match[2]}`] = message;
    }
    return { sentOf, errors: shown };
  }

  /** Datos del conteo (cabecera de las pantallas). */
  function countFacts(count: InventoryCount, extra: SafeHtml[] = []): SafeHtml {
    return render('partials/kardex-totals-list', {
      rows: join([
        dataRow('Estado', countStatusLabel(count.status)),
        dataRow('Alcance', scopeText(count)),
        dataRow('Abierto', `${displayDate(count.openedAt)} por ${count.openedBy}`),
        ...(count.closedAt ? [dataRow(count.status === 'cancelado' ? 'Cancelado' : 'Aplicado', `${displayDate(count.closedAt)} por ${count.closedBy ?? '—'}`)] : []),
        ...extra,
      ]),
    });
  }

  return {
    /** Lista de conteos (del más reciente al más antiguo), con «Abrir conteo» o el enlace al abierto. */
    inventoryCounts({ context, data, notices = [] }: { context: PageContext; data: InventoryCountListResponse; notices?: SafeHtml[] }): SafeHtml {
      const open = data.counts.find((count) => count.status === 'abierto') ?? null;
      const pages = Math.max(1, Math.ceil(data.page.total / data.page.size));
      const pageLink = (number: number, label: string) => render('partials/inventory-page-link', { href: `${COUNTS_PATH}?pagina=${number}`, label });
      const rows = data.counts.map((count) =>
        row([
          headCell(link(countPath(count.id), `#${count.id}`)),
          cell(scopeText(count)),
          cell(countStatusLabel(count.status)),
          cell(displayDate(count.openedAt)),
          cell(count.openedBy),
          count.documentId === null ? cell(count.status === 'aplicado' ? 'Sin diferencias' : '—') : cellHtml(link(documentPath(count.documentId), `#${count.documentId}`)),
        ]),
      );
      const list =
        rows.length > 0
          ? table('counts-caption', 'Conteos físicos, del más reciente al más antiguo', ['Conteo', 'Alcance', 'Estado', 'Abierto', 'Por', 'Documento'], rows)
          : render('partials/empty', { text: data.page.total > 0 ? 'Esta página no existe.' : 'Aún no hay conteos.' });
      const pagination =
        pages > 1
          ? render('partials/inventory-pagination', {
              text: `Página ${data.page.number} de ${pages}`,
              links: join([...(data.page.number > 1 ? [pageLink(data.page.number - 1, 'Anterior')] : []), ...(data.page.number < pages ? [pageLink(data.page.number + 1, 'Siguiente')] : [])]),
            })
          : none();
      return countPage('Conteos', context, render('pages/inventory-detail', {
        backHref: '/inventario/existencias',
        backLabel: 'Volver a existencias',
        eyebrow: 'Inventario',
        title: 'Conteos',
        subtitle: 'Cuenta lo que hay en el almacén y ajusta las existencias a lo contado. Solo puede haber un conteo abierto a la vez; mientras está abierto, el resto del inventario sigue funcionando.',
        actions: open ? actionLink(countPath(open.id), `Continuar el conteo #${open.id}`) : data.page.number === 1 ? actionLink(NEW_COUNT_PATH, 'Abrir conteo') : none(),
        buttons: none(),
        notices: join(notices),
        sections: join([section('conteos', 'Conteos', join([list, pagination]))]),
      }));
    },

    /** Abrir un conteo: de una categoría activa o de todo el inventario. */
    inventoryCountOpen({ context, categories, categoryId, requestId, errors = {}, notices = [] }: { context: PageContext; categories: readonly { id: number; name: string }[] | null; categoryId: string; requestId: string; errors?: Record<string, string>; notices?: SafeHtml[] }): SafeHtml {
      const summary = summaryOf(errors, () => '');
      const field = describe('categoryId', categories === null ? 'No se pudieron cargar las categorías: puedes abrir el conteo de todo el inventario.' : 'Solo categorías activas. El conteo incluye los artículos activos con existencias de la categoría.', errors.categoryId);
      return countPage('Abrir conteo', context, render('pages/inventory-simple-form', {
        backHref: COUNTS_PATH,
        backLabel: 'Volver a conteos',
        title: 'Abrir conteo',
        notices: join([...(summary ? [summary] : []), ...notices]),
        before: render('partials/inventory-paragraph', { text: 'Al abrirlo no cambia ninguna existencia: capturas lo contado y, al final, revisas las diferencias y aplicas el conteo. Puedes cancelarlo mientras esté abierto.' }),
        formId: 'inventory-count-open',
        action: NEW_COUNT_PATH,
        csrfToken: context.csrfToken,
        // Un reenvío del formulario no abre dos conteos (Idempotency-Key).
        hidden: hidden('requestId', requestId),
        fields: render('partials/field-select', {
          ...field,
          label: 'Alcance',
          span: 'md:col-span-2',
          attrs: attrs(field.aria),
          options: join([option('', 'Todo el inventario', categoryId), ...(categories ?? []).map((category) => option(String(category.id), `Categoría ${category.name}`, categoryId))]),
        }),
        buttons: render('partials/submit', { value: 'open', label: 'Abrir conteo' }),
      }));
    },

    /** Detalle: lo capturado con su diferencia (y, ya aplicado, el motivo), y las acciones del conteo abierto. */
    inventoryCount({ context, data, notices = [] }: { context: PageContext; data: InventoryCountDetailResponse; notices?: SafeHtml[] }): SafeHtml {
      const { count, lines } = data;
      const open = count.status === 'abierto';
      const applied = count.status === 'aplicado';
      const differences = lines.filter((line) => !/^-?0+\.0+$/.test(line.difference)).length;
      const rows = lines.map((line) =>
        row([
          headCell(name(line.item.name)),
          cell(quantityWithUnit(line.countedQuantity, line.item.baseUnit), 'text-right tabular-nums'),
          cell(quantityWithUnit(line.theoreticalQuantity, line.item.baseUnit), 'text-right tabular-nums'),
          cell(signedQuantity(line.difference, line.item.baseUnit), 'text-right tabular-nums'),
          ...(applied ? [cell(line.reason ? `${COUNT_REASON_LABELS[line.reason] ?? line.reason}${line.note ? `: ${line.note}` : ''}` : '—')] : []),
          cell(`${displayDate(line.capturedAt)} por ${line.capturedBy}`),
        ]),
      );
      const labels: (string | [string, string])[] = ['Artículo', ['Contado', 'text-right'], ['Existencia teórica al capturar', 'text-right'], ['Diferencia', 'text-right'], ...(applied ? ['Motivo'] : []), 'Capturado'];
      const title = `Conteo #${count.id}`;
      return countPage(title, context, render('pages/inventory-detail', {
        backHref: COUNTS_PATH,
        backLabel: 'Volver a conteos',
        eyebrow: 'Conteo físico',
        title,
        subtitle: `${countStatusLabel(count.status)} · ${scopeText(count)}`,
        actions: join([
          ...(open ? [actionLink(countCapturePath(count.id), 'Capturar'), actionLink(countReviewPath(count.id), 'Revisar y aplicar'), actionLink(countCancelPath(count.id), 'Cancelar conteo')] : []),
          ...(count.documentId !== null ? [actionLink(documentPath(count.documentId), `Ver el documento #${count.documentId}`)] : []),
        ]),
        buttons: none(),
        notices: join(notices),
        sections: join([
          section('datos', 'Datos', countFacts(count, [dataRow('Capturados', `${lines.length} ${lines.length === 1 ? 'artículo' : 'artículos'} (${differences} con diferencia)`), ...(applied && count.documentId === null ? [dataRow('Documento', 'Sin diferencias: no se generó ningún documento.')] : [])])),
          section(
            'capturado',
            'Capturado',
            lines.length > 0 ? table('count-lines-caption', `Artículos capturados en el conteo #${count.id}`, labels, rows) : render('partials/empty', { text: open ? 'Aún no has capturado ningún artículo.' : 'No se capturó ningún artículo.' }),
          ),
        ]),
      }));
    },

    /** Captura de una página (50 artículos): existencia de ahora, cantidad contada y unidad. */
    inventoryCountCapture({ context, data, values, errors: sentErrors = {}, notices = [] }: { context: PageContext; data: InventoryCountSheetResponse; values?: CaptureRowValues[]; errors?: Record<string, string>; notices?: SafeHtml[] }): SafeHtml {
      const { count, entries } = data;
      const { sentOf, errors } = captureByItem(entries, values, sentErrors);
      const pages = Math.max(1, Math.ceil(data.page.total / data.page.size));
      const title = `Capturar el conteo #${count.id}`;
      const lines = entries.map((entry, slot) => {
        const unit = entry.item.baseUnit;
        const sent = sentOf(entry.item.id);
        const quantity = sent ? sent.quantity : entry.line ? trimDecimal(entry.line.enteredQuantity) : '';
        const chosenUnit = sent ? sent.unit : (entry.line?.enteredUnit ?? unit ?? '');
        const units = [...new Set([...(unit ? [unit] : []), ...entry.item.units.map((packaging) => packaging.name)])];
        const quantityField = describe(`lines.${slot}.quantity`, null, lineError(errors, slot, 'quantity'));
        const unitField = describe(`lines.${slot}.unit`, null, errors[`lines.${slot}.unit`]);
        return render('partials/kardex-line', {
          id: fieldId(`lines.${slot}`),
          legend: entry.item.name,
          columns: 'lg:grid-cols-3',
          fields: join([
            hidden(`lines.${slot}.itemId`, String(entry.item.id)),
            render('partials/inventory-readonly', {
              label: entry.line ? 'Existencia teórica al capturar' : 'Existencia de ahora',
              value: entry.line ? quantityWithUnit(entry.line.theoreticalQuantity, unit) : quantityWithUnit(entry.quantity, unit),
            }),
            render('partials/field-input', { ...quantityField, label: 'Contado', optional: '', span: '', value: quantity, attrs: attrs([['inputmode', 'decimal'], ['autocomplete', 'off'], ['maxlength', 20], ...quantityField.aria]) }),
            render('partials/field-select', { ...unitField, label: 'Unidad', span: '', attrs: attrs(unitField.aria), options: join(units.map((name) => option(name, name, chosenUnit))) }),
          ]),
        });
      });
      const hasNext = data.page.number < pages;
      const summary = summaryOf(errors, (index) => entries[index]?.item.name ?? `Línea ${index + 1}`);
      return countPage(title, context, render('pages/inventory-count-form', {
        backHref: countPath(count.id),
        backLabel: `Volver al conteo #${count.id}`,
        title,
        notices: join([...(summary ? [summary] : []), ...notices]),
        before: join([
          section('datos', 'Conteo', countFacts(count, [dataRow('Capturados', `${data.captured} ${data.captured === 1 ? 'artículo' : 'artículos'}`), dataRow('Página', `${data.page.number} de ${pages} (${data.page.total} ${data.page.total === 1 ? 'artículo' : 'artículos'} en el alcance)`)])),
        ]),
        formId: 'inventory-count-capture',
        action: `${countCapturePath(count.id)}?pagina=${data.page.number}`,
        csrfToken: context.csrfToken,
        hidden: hidden('rows', String(entries.length)),
        legend: 'Artículos',
        intro: 'Escribe lo que contaste de cada artículo (0 si no queda nada), con punto decimal y hasta 3 decimales. Deja vacío lo que no contaste: no se incluye en el conteo. Al aplicar, la diferencia con la existencia teórica de la captura se suma a la existencia de ese momento.',
        linesError: errors.lines ? render('partials/field-error', { id: 'f-lines-error', message: errors.lines }) : none(),
        lines: lines.length > 0 ? join(lines) : render('partials/empty', { text: data.page.total > 0 ? 'Esta página no existe.' : 'No hay artículos activos con existencias en el alcance de este conteo.' }),
        buttons: lines.length > 0 ? join([render('partials/submit', { value: hasNext ? 'next' : 'review', label: hasNext ? 'Guardar y seguir' : 'Guardar y revisar' }), render('partials/submit-secondary', { value: 'save', label: 'Guardar' })]) : none(),
        cancelLabel: 'Volver al conteo',
      }));
    },

    /** Revisión: las diferencias con su motivo (y nota con «Otro»); «Aplicar conteo» lo confirma. */
    inventoryCountReview({ context, data, values, errors = {}, notices = [] }: { context: PageContext; data: InventoryCountDetailResponse; values?: ReadonlyMap<number, ReviewRowValues>; errors?: Record<string, string>; notices?: SafeHtml[] }): SafeHtml {
      const { count } = data;
      const differences = data.lines.filter((line) => !/^-?0+\.0+$/.test(line.difference));
      const equal = data.lines.length - differences.length;
      const title = `Revisar el conteo #${count.id}`;
      const lines = differences.map((line, slot) => {
        const unit = line.item.baseUnit;
        const sent = values?.get(line.item.id);
        const reasonField = describe(`lines.${slot}.reason`, null, lineError(errors, slot, 'reason'));
        const noteField = describe(`lines.${slot}.note`, 'Obligatoria con el motivo «Otro». Máximo 400 caracteres.', errors[`lines.${slot}.note`]);
        return render('partials/kardex-line', {
          id: fieldId(`lines.${slot}`),
          legend: `${line.item.name}: ${signedQuantity(line.difference, unit)}`,
          columns: 'lg:grid-cols-4',
          fields: join([
            hidden(`lines.${slot}.itemId`, String(line.item.id)),
            render('partials/inventory-readonly', { label: 'Contado / teórica al capturar', value: `${quantityWithUnit(line.countedQuantity, unit)} / ${quantityWithUnit(line.theoreticalQuantity, unit)}` }),
            render('partials/field-select', {
              ...reasonField,
              label: 'Motivo',
              span: '',
              attrs: attrs([['required', true], ...reasonField.aria]),
              options: join([option('', 'Elige el motivo', sent?.reason ?? ''), ...Object.entries(COUNT_REASON_LABELS).map(([value, label]) => option(value, value === 'otro' ? 'Otro (explícalo en la nota)' : label, sent?.reason ?? ''))]),
            }),
            render('partials/field-input', { ...noteField, label: 'Nota', optional: ' (opcional)', span: 'sm:col-span-2 lg:col-span-2', value: sent?.note ?? '', attrs: attrs([['maxlength', 400], ['autocomplete', 'off'], ...noteField.aria]) }),
          ]),
        });
      });
      const summary = summaryOf(errors, (index) => differences[index]?.item.name ?? `Línea ${index + 1}`, 'reason');
      return countPage(title, context, render('pages/inventory-count-form', {
        backHref: countPath(count.id),
        backLabel: `Volver al conteo #${count.id}`,
        title,
        notices: join([...(summary ? [summary] : []), ...notices]),
        before: join([
          section('datos', 'Conteo', countFacts(count, [dataRow('Capturados', `${data.lines.length} ${data.lines.length === 1 ? 'artículo' : 'artículos'}: ${differences.length} con diferencia y ${equal} sin diferencia`)])),
          render('partials/inventory-paragraph', {
            text:
              differences.length > 0
                ? 'Al aplicar, cada diferencia se suma a la existencia de ese momento en un documento Conteo: los movimientos registrados después de capturar no se pierden. Un faltante sale al costo promedio (CPP); un sobrante entra al CPP vigente y no lo cambia. El conteo aplicado no se puede revertir: si algo sale mal, se corrige con un Ajuste.'
                : 'Ningún artículo capturado tiene diferencia: al aplicar, el conteo se cierra sin generar documento ni mover existencias.',
          }),
        ]),
        formId: 'inventory-count-review',
        action: countReviewPath(count.id),
        csrfToken: context.csrfToken,
        hidden: hidden('rows', String(differences.length)),
        legend: 'Diferencias',
        intro: differences.length > 0 ? `Elige el motivo de cada diferencia (${differences.length}).` : 'Sin diferencias.',
        linesError: errors.lines ? render('partials/field-error', { id: 'f-lines-error', message: errors.lines }) : none(),
        lines: lines.length > 0 ? join(lines) : render('partials/empty', { text: data.lines.length > 0 ? 'Todo lo capturado coincide con la existencia teórica.' : 'Aún no has capturado ningún artículo: captura al menos uno antes de aplicar.' }),
        buttons: data.lines.length > 0 ? render('partials/submit', { value: 'apply', label: 'Aplicar conteo' }) : none(),
        cancelLabel: 'Volver al conteo',
      }));
    },

    /** Confirmación de la cancelación (no mueve existencias). */
    inventoryCountCancel({ context, count, notices = [] }: { context: PageContext; count: InventoryCount; notices?: SafeHtml[] }): SafeHtml {
      const title = `Cancelar el conteo #${count.id}`;
      return countPage(title, context, render('pages/inventory-simple-form', {
        backHref: countPath(count.id),
        backLabel: `Volver al conteo #${count.id}`,
        title,
        notices: join(notices),
        before: join([
          section('datos', 'Conteo', countFacts(count)),
          render('partials/inventory-paragraph', { text: 'Se cierra sin tocar ninguna existencia y lo capturado ya no se podrá aplicar. Después podrás abrir otro conteo.' }),
        ]),
        formId: 'inventory-count-cancel',
        action: countCancelPath(count.id),
        csrfToken: context.csrfToken,
        hidden: none(),
        fields: render('partials/inventory-readonly', { label: 'Alcance', value: scopeText(count) }),
        buttons: render('partials/submit', { value: 'cancel', label: 'Cancelar conteo' }),
      }));
    },
  };
}

export type CountViews = ReturnType<typeof createCountViews>;
