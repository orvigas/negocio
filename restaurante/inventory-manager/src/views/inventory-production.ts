import type { ProductionPreviewKitchenResponse, ProductionPreviewResponse } from '@restaurante/contracts';
import type { Renderer, SafeHtml } from '@restaurante/web';

import type { NoticeOptions, PageContext, PageOptions } from './index.ts';
import { trimDecimal } from './inventory.ts';
import { shiftDay } from './inventory-documents.ts';
import { DOCUMENTS_PATH, PRODUCTION_PATH, quantityWithUnit, unitCost } from './inventory-kardex.ts';
import { money, recipeVersionPath } from './inventory-recipes.ts';

/**
 * Lote de producción en el admin (REQ-F-052, RF-T4-1, D-SF-1 y D-SF-2), en dos pasos y sin JavaScript:
 *
 * 1. Formulario: el Intermedio, las tandas, la cantidad real, la fecha del hecho y una nota.
 * 2. Vista previa del servidor con la receta vigente: cantidad esperada, consumo de cada ingrediente y los
 *    avisos (existencia negativa, ingrediente inactivo y «Costo incompleto» con los nombres de los
 *    ingredientes sin costo). Con costo incompleto hay que marcar la confirmación; «Registrar lote» envía la
 *    versión revisada (si la receta cambió entretanto, la API responde 409 y se vuelve a revisar).
 *
 * Cocina ve lo mismo sin costos ni importes (CA-19). Errores por campo con texto y foco (resumen de errores).
 */

export interface ProductionFormValues {
  /** Id del Intermedio (texto del formulario). */
  item: string;
  batches: string;
  actualQuantity: string;
  occurredOn: string;
  note: string;
}

export interface ProductionItemOption {
  id: number;
  name: string;
  baseUnit: string | null;
}

export type ProductionPreview = ProductionPreviewResponse | ProductionPreviewKitchenResponse;

const FIELD_LABELS: Readonly<Record<string, string>> = Object.freeze({
  item: 'Intermedio',
  batches: 'Tandas',
  actualQuantity: 'Cantidad real obtenida',
  occurredOn: 'Fecha del hecho',
  note: 'Nota',
  confirmIncompleteCost: 'Confirmación del costo incompleto',
});

interface ProductionViewHelpers {
  render: Renderer['render'];
  join: Renderer['join'];
  attrs: (entries: [string, string | number | boolean | undefined][]) => SafeHtml;
  page: (options: PageOptions) => SafeHtml;
  notice: (options: NoticeOptions) => SafeHtml;
  errorSummary: (errors: Record<string, string>, fields: readonly { name: string; label: string }[]) => SafeHtml | null;
  fieldId: (name: string) => string;
}

export function createProductionViews({ render, join, attrs, page, notice, errorSummary, fieldId }: ProductionViewHelpers) {
  const none = () => join([]);
  const hidden = (values: Record<string, string>) => join(Object.entries(values).map(([name, value]) => render('partials/hidden', { name, value })));
  const productionPage = (title: string, context: PageContext | null, body: SafeHtml) => page({ title, ...(context ? { context } : {}), section: 'inventory-documents', body });
  const summaryOf = (errors: Record<string, string>) => errorSummary(errors, Object.keys(errors).flatMap((name) => (name in FIELD_LABELS ? [{ name, label: FIELD_LABELS[name] ?? name }] : [])));
  const cell = (text: string, align = '') => render('partials/recipe-cell', { text, align });
  const cellHtml = (content: SafeHtml, align = '') => render('partials/recipe-cell-html', { content, align });
  const state = (text: string, modifier: 'negative' | 'no-cost' | 'inactive') =>
    render('partials/kardex-state', { text, modifier, icon: modifier === 'negative' ? '⚠' : '•', toneClass: modifier === 'negative' ? 'text-error' : 'text-maiz' });
  const dataRow = (term: string, value: string) => render('partials/inventory-data-row', { term, value });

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
  function input(name: string, label: string, value: string, error: string | undefined, help: string | null, extra: [string, string | number | boolean | undefined][] = []): SafeHtml {
    const field = describe(name, help, error);
    return render('partials/field-input', { ...field, label, optional: '', span: '', value, attrs: attrs([...extra, ...field.aria]) });
  }

  return {
    /** Paso 1: el formulario del lote (también al volver a corregirlo o ante un error). */
    inventoryProductionForm({
      context,
      csrfToken,
      values,
      requestId,
      items,
      today,
      errors = {},
      notices = [],
    }: {
      context: PageContext | null;
      csrfToken: string;
      values: ProductionFormValues;
      requestId: string;
      /** Intermedios activos con existencias; null: la API no respondió. */
      items: readonly ProductionItemOption[] | null;
      today: string;
      errors?: Record<string, string>;
      notices?: SafeHtml[];
    }): SafeHtml {
      const summary = summaryOf(errors);
      const known = items ?? (values.item ? [{ id: Number(values.item), name: `Intermedio #${values.item}`, baseUnit: null }] : []);
      const itemField = describe('item', items !== null && items.length === 0 ? 'No hay Intermedios activos con existencias.' : 'Solo Intermedios activos; el lote usa su receta vigente.', errors.item);
      const option = (value: string, label: string) => render('partials/option', { value, label, selected: value === values.item ? render('partials/selected') : none() });
      const fields = [
        render('partials/field-select', {
          ...itemField,
          label: FIELD_LABELS.item ?? 'Intermedio',
          span: 'md:col-span-2',
          attrs: attrs([['required', true], ...itemField.aria]),
          options: join([option('', 'Elige el Intermedio'), ...known.map((item) => option(String(item.id), item.baseUnit ? `${item.name} (${item.baseUnit})` : item.name))]),
        }),
        input('batches', FIELD_LABELS.batches ?? 'Tandas', values.batches, errors.batches, 'Cuántas veces se hizo la receta (mayor que 0, hasta 3 decimales; p. ej. 2 o 0.5).', [['inputmode', 'decimal'], ['autocomplete', 'off'], ['maxlength', 20], ['required', true]]),
        input('actualQuantity', FIELD_LABELS.actualQuantity ?? 'Cantidad real obtenida', values.actualQuantity, errors.actualQuantity, 'Lo que realmente salió, en la unidad base del Intermedio (mayor que 0, hasta 3 decimales).', [['inputmode', 'decimal'], ['autocomplete', 'off'], ['maxlength', 20], ['required', true]]),
        input('occurredOn', FIELD_LABELS.occurredOn ?? 'Fecha del hecho', values.occurredOn, errors.occurredOn, today ? `Hoy o hasta 31 días atrás (desde el ${shiftDay(today, -31)}); nunca una fecha futura.` : 'Hoy o hasta 31 días atrás; nunca una fecha futura.', [
          ['type', 'date'],
          ['required', true],
          ...(today ? ([['max', today], ['min', shiftDay(today, -31)]] as [string, string][]) : []),
        ]),
        (() => {
          const field = describe('note', 'Máximo 400 caracteres.', errors.note);
          return render('partials/field-textarea', { ...field, label: FIELD_LABELS.note ?? 'Nota', optional: ' (opcional)', value: values.note, attrs: attrs([['maxlength', 400], ...field.aria]) });
        })(),
      ];
      return productionPage('Registrar lote', context, render('pages/inventory-simple-form', {
        backHref: DOCUMENTS_PATH,
        backLabel: 'Volver a documentos',
        title: 'Registrar lote',
        notices: join([...(summary ? [summary] : []), ...notices]),
        before: render('partials/inventory-paragraph', { text: 'Primero revisas el lote: se calcula con la receta vigente del Intermedio y las existencias de ahora. Nada se registra hasta que lo confirmes en la vista previa.' }),
        formId: 'inventory-production-form',
        action: PRODUCTION_PATH,
        csrfToken,
        hidden: hidden({ requestId, today }),
        fields: join(fields),
        buttons: render('partials/submit', { value: 'preview', label: 'Revisar el lote' }),
      }));
    },

    /** Paso 2: la vista previa con los avisos y, con costo incompleto, la confirmación (D-SF-1 y D-SF-2). */
    inventoryProductionPreview({
      context,
      csrfToken,
      values,
      requestId,
      today,
      preview,
      errors = {},
      notices = [],
    }: {
      context: PageContext;
      csrfToken: string;
      values: ProductionFormValues;
      requestId: string;
      today: string;
      preview: ProductionPreview;
      errors?: Record<string, string>;
      notices?: SafeHtml[];
    }): SafeHtml {
      const full = 'costsVisible' in preview ? null : preview;
      const unit = preview.item.baseUnit;
      const negatives = preview.lines.filter((line) => line.negative).map((line) => line.name);
      const inactive = preview.lines.filter((line) => !line.active).map((line) => line.name);
      const warnings: SafeHtml[] = [
        ...(preview.costIncomplete
          ? [
              notice({
                tone: 'warning',
                title: 'Costo incompleto: hay ingredientes sin costo.',
                paragraphs: [
                  `Sin costo: ${preview.missing.join(', ')}.`,
                  'Si registras el lote, el Intermedio entra solo con el costo de los ingredientes conocidos y el documento queda marcado «Costo incompleto». Para registrarlo así, marca la confirmación.',
                ],
              }),
            ]
          : []),
        ...(negatives.length > 0 ? [notice({ tone: 'warning', title: 'Alguna existencia quedará negativa.', paragraphs: [`${negatives.join(', ')}. Se permite: el artículo aparecerá como «Negativo» en Existencias.`] })] : []),
        ...(inactive.length > 0 ? [notice({ tone: 'warning', title: 'La receta usa ingredientes inactivos.', paragraphs: [`${inactive.join(', ')}. Se descuentan igual.`] })] : []),
      ];
      const labels: (string | [string, string])[] = full
        ? ['Ingrediente', ['Consumo', 'text-right'], ['Costo unitario', 'text-right'], ['Valor', 'text-right'], ['Existencia resultante', 'text-right'], 'Aviso']
        : ['Ingrediente', ['Consumo', 'text-right'], ['Existencia resultante', 'text-right'], 'Aviso'];
      const marks = (line: ProductionPreview['lines'][number], noCost: boolean): SafeHtml => {
        const list = [
          ...(line.negative ? [state('Quedará negativa', 'negative')] : []),
          ...(noCost ? [state('Sin costo', 'no-cost')] : []),
          ...(line.active ? [] : [state('Inactivo', 'inactive')]),
          ...(line.inventoriable ? [] : [state('No inventariable: no se descuenta', 'inactive')]),
        ];
        return list.length > 0 ? cellHtml(join(list)) : cell('—');
      };
      const rows = preview.lines.map((line, index) => {
        // Cocina (CA-19) recibe las líneas sin costo; administrador y gerente, con su costo y valor.
        const costed = full?.lines[index] ?? null;
        const noCost = preview.missing.includes(line.name) && (costed ? costed.unitCost === null : true);
        return render('partials/recipe-row', {
          cells: join([
            render('partials/recipe-cell-head', { content: render('partials/recipe-ingredient', { name: line.name, flag: none() }) }),
            cell(quantityWithUnit(line.quantity, line.baseUnit), 'text-right tabular-nums'),
            ...(costed
              ? [
                  costed.unitCost === null ? cellHtml(state('Sin costo', 'no-cost'), 'text-right') : cell(unitCost(costed.unitCost), 'text-right tabular-nums'),
                  costed.value === null ? cell('—', 'text-right') : cell(money(costed.value), 'text-right tabular-nums'),
                ]
              : []),
            cell(line.balanceAfter === null ? '—' : quantityWithUnit(line.balanceAfter, line.baseUnit), 'text-right tabular-nums'),
            marks(line, noCost),
          ]),
        });
      });
      const head = join(labels.map((entry) => (typeof entry === 'string' ? render('partials/recipe-th', { label: entry, align: '' }) : render('partials/recipe-th', { label: entry[0], align: entry[1] }))));
      const facts = [
        dataRow('Intermedio', preview.item.name),
        dataRow('Receta', `Versión ${preview.recipeVersion.number}: rinde ${quantityWithUnit(preview.recipeVersion.yieldQuantity, unit)} por tanda`),
        dataRow('Tandas', trimDecimal(preview.batches)),
        dataRow('Cantidad esperada', quantityWithUnit(preview.expectedQuantity, unit)),
        dataRow('Cantidad real', quantityWithUnit(preview.actualQuantity, unit)),
        ...(full ? [dataRow('Costo de entrada', `${unitCost(full.entry.unitCost)}${unit ? ` / ${unit}` : ''} (valor ${money(full.entry.value)})${full.costIncomplete ? ' · Costo incompleto' : ''}`)] : []),
      ];
      const summary = summaryOf(errors);
      const confirmField = describe('confirmIncompleteCost', null, errors.confirmIncompleteCost);
      return productionPage('Revisar el lote', context, render('pages/inventory-simple-form', {
        backHref: DOCUMENTS_PATH,
        backLabel: 'Volver a documentos',
        title: 'Revisar el lote',
        notices: join([...(summary ? [summary] : []), ...notices]),
        before: join([
          render('partials/inventory-paragraph', { text: 'Así quedaría el lote con las existencias de ahora: salen los ingredientes y entra la cantidad real del Intermedio. Si algo no cuadra, corrígelo antes de registrar.' }),
          ...warnings,
          render('partials/inventory-section', { id: 'lote-datos', title: 'Lote', content: render('partials/kardex-totals-list', { rows: join(facts) }) }),
          render('partials/inventory-section', {
            id: 'lote-ingredientes',
            title: 'Ingredientes',
            content: render('partials/recipe-table', { captionId: 'production-caption', caption: `Consumo de ingredientes de ${preview.item.name}`, head, rows: join(rows) }),
          }),
          render('partials/link-paragraph', { href: recipeVersionPath(preview.recipeVersion.id), label: `Ver la versión ${preview.recipeVersion.number} de la receta` }),
        ]),
        formId: 'inventory-production-confirm',
        action: PRODUCTION_PATH,
        csrfToken,
        hidden: hidden({ requestId, today, item: values.item, recipeVersionId: String(preview.recipeVersion.id), batches: values.batches, actualQuantity: values.actualQuantity, occurredOn: values.occurredOn, note: values.note }),
        fields: join([
          render('partials/inventory-readonly', { label: 'Fecha del hecho', value: values.occurredOn }),
          render('partials/inventory-readonly', { label: 'Nota', value: values.note.trim() === '' ? '—' : values.note }),
          ...(preview.costIncomplete
            ? [
                render('partials/field-checkbox', {
                  ...confirmField,
                  span: 'md:col-span-2',
                  label: 'Registrar el lote con el costo incompleto',
                  checked: none(),
                  attrs: attrs(confirmField.aria),
                }),
              ]
            : []),
        ]),
        buttons: join([render('partials/submit', { value: 'save', label: 'Registrar lote' }), render('partials/submit-secondary', { value: 'edit', label: 'Corregir' })]),
      }));
    },
  };
}

export type ProductionViews = ReturnType<typeof createProductionViews>;
