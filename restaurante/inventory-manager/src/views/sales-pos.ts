import { SALES_MANAGER_ROLES, pesos, type PublicBusinessId, type SaleOptionsResponse, type SalePreviewAnyResponse } from '@restaurante/contracts';
import type { Renderer, SafeHtml } from '@restaurante/web';

import type { PageContext, PageOptions } from './index.ts';
import { SALES_PATH, SALE_CHECKOUT_PATH, SALE_NEW_PATH, SALE_REVIEW_PATH } from './sales.ts';

/**
 * Punto de venta del admin (REQ-F-056, PR 3; diseño aprobado en Stitch, «Culinary Operations Workstation»).
 * Tres pasos sin JavaScript: 1) negocio y productos, 2) resumen y cobro, 3) el detalle de la venta con el
 * aviso «Venta registrada, folio N» (303). El estado viaja en el propio formulario (cantidades y clave del
 * envío en el paso 1; líneas, total visto y la misma clave ocultos en el paso 2): el precio, el total y el
 * folio los decide la API. Controles de 44 px, un solo h1, errores con texto (no solo color), `role="alert"` y foco. El JS de
 * `public/js/modules/sale-pos.js` solo suma el total y el cambio en vivo.
 */

/** Cantidad de una unidad de venta (`q.p12:pieza`) o de una variante del artículo enlazado (`qv.31.p12:unidad`). */
export const quantityField = (unitKey: string): string => `q.${unitKey}`;
export const variantQuantityField = (variantId: number, unitKey: string): string => `qv.${variantId}.${unitKey}`;
/** Importe pagado con una forma del catálogo (`pago.efectivo`, `pago.vales`; REQ-F-057, PT-8). */
export const paymentField = (method: string): string => `pago.${method}`;
/** Propina (REQ-F-057, DT-T2-15): opción elegida («0», el importe sugerido en centavos o «libre»), monto libre, forma y confirmación. */
export const TIP_FIELD = 'propina';
export const TIP_FREE_FIELD = 'propina.libre';
export const TIP_METHOD_FIELD = 'propina.forma';
export const TIP_CONFIRM_FIELD = 'propina.confirmada';
export const TIP_FREE = 'libre';

/**
 * Propina escrita en el cobro, en centavos: 0 sin propina; undefined si el monto libre no es un importe válido. La
 * opción sugerida lleva su importe (lo calcula la API con PC-5); la API vuelve a validar la suma de los pagos.
 */
export function tipFromValues(values: Readonly<Record<string, string>>): number | undefined {
  const choice = values[TIP_FIELD] ?? '0';
  if (choice === TIP_FREE) {
    const amount = parsePesos(values[TIP_FREE_FIELD]);
    return amount === undefined ? undefined : (amount ?? 0);
  }
  return /^\d{1,10}$/.test(choice) ? Number(choice) : undefined;
}
/** Forma de pago activa que ofrece el punto de venta (de las opciones de la API). */
export type PosPaymentMethod = SaleOptionsResponse['paymentMethods'][number];
export const RECEIVED_FIELD = 'recibido';
export const LATE_DATE_FIELD = 'fecha';
export const LATE_NOTE_FIELD = 'nota';
export const LATE_NOTE_MAX = 400;

/** Línea de la venta tal como viaja oculta entre los pasos. */
export interface PosLine {
  unitKey: string;
  quantity: number;
  variantItemId: number | null;
}

const PESOS = /^\$?\s*(\d{1,7})(?:[.,](\d{1,2}))?$/;
/** Importe escrito en pesos («150», «150.5», «$150,50») en centavos; null si está vacío o en 0; undefined si no es válido. */
export function parsePesos(raw: string | undefined): number | null | undefined {
  const text = (raw ?? '').trim();
  if (text === '') return null;
  const match = PESOS.exec(text);
  if (!match) return undefined;
  const cents = Number(match[1]) * 100 + Number((match[2] ?? '').padEnd(2, '0'));
  return cents === 0 ? null : cents;
}
/** Centavos -> texto de un campo de importe («260.00»). */
export const pesosInput = (cents: number): string => (cents / 100).toFixed(2);

/** Pantalla de la caja (`CASH_PATH` de views/cash.ts; se repite aquí para no importar en ciclo). */
const CASH_OPEN_LINK = '/caja';
const BUSINESS_LABELS: Readonly<Record<PublicBusinessId, string>> = Object.freeze({ molotes: 'Molotes', birria: 'Birria El Muñeco' });
const STEP_NAMES = ['Productos', 'Resumen y cobro', 'Venta registrada'] as const;
const piecesText = (count: number): string => (count === 1 ? '1 pieza' : `${count} piezas`);

interface SalePosHelpers {
  render: Renderer['render'];
  join: Renderer['join'];
  attrs: (entries: [string, string | number | boolean | undefined][]) => SafeHtml;
  page: (options: PageOptions) => SafeHtml;
  fieldId: (name: string) => string;
}

export function createSalePosViews({ render, join, attrs, page, fieldId }: SalePosHelpers) {
  const none = () => join([]);
  const steps = (number: 1 | 2) =>
    render('partials/sale-steps', {
      number,
      name: STEP_NAMES[number - 1],
      segments: join(STEP_NAMES.map((_, index) => render('partials/sale-step-segment', { toneClass: index < number ? 'bg-(--accent)' : 'bg-rim' }))),
    });

  /** Alerta del punto de venta: icono, texto, `role="alert"` y foco al cargar (error o aviso urgente). */
  function alert(tone: 'error' | 'warning', title: string, paragraphs: string[] = [], items: { href: string; text: string }[] = [], links: { href: string; label: string; newTab?: boolean }[] = []): SafeHtml {
    return render('partials/sale-alert', {
      tone,
      toneClass: tone === 'error' ? 'border-l-error' : 'border-l-adobo',
      iconClass: tone === 'error' ? 'text-error' : 'text-maiz',
      title,
      content: join([
        ...paragraphs.map((text) => render('partials/paragraph', { text })),
        ...(items.length > 0
          ? [render('partials/error-summary', { items: join(items.map((item) => (item.href ? render('partials/sale-alert-item', { id: item.href, text: item.text }) : render('partials/error-summary-text', { message: item.text })))) })]
          : []),
        ...links.map(({ newTab, ...link }) => render(newTab ? 'partials/link-paragraph-new-tab' : 'partials/link-paragraph', link)),
      ]),
    });
  }

  /** «Abre la caja» (REQ-F-057, CA-T2-3): enlace a la apertura en otra pestaña, anunciado en su texto (RT-11). */
  const cashClosedAlert = (manager: boolean) =>
    alert(
      'warning',
      'Abre la caja para cobrar.',
      [manager ? 'Sin la caja abierta no se registra la venta. Solo una captura con otra fecha (abajo) queda «Fuera de corte».' : 'Sin la caja abierta no se registra la venta. Abre la caja y vuelve a cobrar: esta venta sigue aquí.'],
      [],
      [{ href: CASH_OPEN_LINK, label: 'Abre la caja (se abre en otra pestaña)', newTab: true }],
    );
  const fieldError = (id: string, message: string | undefined) => (message ? render('partials/field-error', { id: `${id}-error`, message }) : none());
  const aria = (id: string, error: string | undefined, help = false): [string, string | undefined][] => [
    ['aria-invalid', error ? 'true' : undefined],
    ['aria-describedby', [help ? `${id}-help` : undefined, error ? `${id}-error` : undefined].filter(Boolean).join(' ') || undefined],
  ];
  function input(name: string, label: string, value: string, error: string | undefined, help: string | null, extra: [string, string | number | boolean | undefined][] = []) {
    const id = fieldId(name);
    return render('partials/field-input', {
      id,
      name,
      label,
      optional: '',
      span: '',
      value,
      attrs: attrs([...extra, ...aria(id, error, help !== null)]),
      help: help ? render('partials/field-help', { id: `${id}-help`, text: help }) : none(),
      error: fieldError(id, error),
    });
  }

  return {
    /**
     * Paso 1 (RF-2, CA-11): negocio (el propuesto, marcado con su radio) y productos del negocio con precio,
     * con su cantidad. Las unidades enlazadas a un padre muestran una fila por variante activa (DA-3). `values`
     * son las cantidades escritas (por nombre de campo), `errors`, los errores por campo o generales (''), y
     * `requestId`, la clave del envío, que nace aquí y viaja oculta hasta el cobro (CA-10, DEF-005).
     */
    saleNew({ context, options, requestId, values, errors = {} }: { context: PageContext; options: SaleOptionsResponse; requestId: string; values: ReadonlyMap<string, string>; errors?: Record<string, string> }): SafeHtml {
      const ids = new Map<string, string>();
      const labels = new Map<string, string>();
      let pieces = 0;
      let total = 0;
      const groups = new Map<number, SaleOptionsResponse['units']>();
      for (const unit of options.units) groups.set(unit.productId, [...(groups.get(unit.productId) ?? []), unit]);

      const items = [...groups.values()].map((units) => {
        const [first] = units;
        const productName = first?.productName ?? '';
        const allUnavailable = units.every((unit) => !unit.available);
        const withVariants = units.some((unit) => unit.variants !== null && unit.variants.length > 0);
        const rows = units.flatMap((unit) => {
          const entries =
            unit.variants !== null && unit.variants.length > 0
              ? unit.variants.map((variant) => ({ name: variantQuantityField(variant.id, unit.key), label: unit.label ? `${unit.label} · ${variant.name}` : variant.name }))
              : [{ name: quantityField(unit.key), label: unit.label ?? 'Unidad' }];
          return entries.map((entry) => {
            const id = `sale-q-${ids.size + 1}`;
            ids.set(entry.name, id);
            const fullName = `${productName} · ${entry.label}`;
            labels.set(entry.name, fullName);
            const value = values.get(entry.name) ?? '';
            const count = /^\d{1,2}$/.test(value.trim()) ? Number(value.trim()) : 0;
            pieces += count;
            total += count * unit.priceCents;
            const error = errors[entry.name];
            return render('partials/sale-unit', {
              id,
              name: entry.name,
              productName,
              label: entry.label,
              fullName,
              price: pesos(unit.priceCents),
              priceCents: unit.priceCents,
              value: value === '0' ? '' : value,
              tag: !unit.available && !allUnavailable ? render('partials/sale-tag', { text: 'No disponible en la web' }) : none(),
              attrs: attrs(aria(id, error)),
              error: fieldError(id, error),
            });
          });
        });
        return render('partials/sale-product', {
          name: productName,
          tag: allUnavailable ? render('partials/sale-tag', { text: 'No disponible en la web' }) : none(),
          hint: withVariants ? render('partials/field-help', { id: `sale-hint-${first?.productId ?? 0}`, text: 'Escribe cuántos de cada variante.' }) : none(),
          rows: join(rows),
        });
      });

      const entries = Object.entries(errors);
      const notices =
        entries.length > 0
          ? [
              alert(
                'error',
                'No se pudo revisar la venta: corrige lo marcado.',
                [],
                entries.map(([name, message]) => {
                  const id = ids.get(name);
                  return id ? { href: id, text: `${labels.get(name) ?? ''}: ${message}` } : { href: '', text: message };
                }),
              ),
            ]
          : [];
      const businesses = (['molotes', 'birria'] as const).map((business) =>
        render('partials/sale-business-option', {
          value: business,
          label: BUSINESS_LABELS[business],
          note: business === options.proposedBusiness ? 'Propuesto para hoy' : '',
          checked: business === options.business ? render('partials/checked') : none(),
        }),
      );
      return page({
        title: 'Nueva venta',
        context,
        section: 'sales',
        body: render('pages/sale-new', {
          backHref: SALES_PATH,
          steps: steps(1),
          notices: join(notices),
          action: SALE_NEW_PATH,
          businesses: join(businesses),
          businessHelp: `Propuesto para hoy: ${BUSINESS_LABELS[options.proposedBusiness]}. Para cambiar de negocio, márcalo y pulsa «Ver productos de este negocio»: se muestran sus productos y la venta empieza de nuevo.`,
          reviewAction: SALE_REVIEW_PATH,
          csrfToken: context.csrfToken,
          business: options.business,
          requestId,
          businessName: BUSINESS_LABELS[options.business],
          productsHelp: 'Escribe cuántos se venden de cada uno. Los marcados «No disponible en la web» también se venden aquí.',
          products: items.length > 0 ? render('partials/sale-product-list', { items: join(items) }) : render('partials/empty', { text: 'Este negocio no tiene productos con precio en el menú.' }),
          footerText: pieces > 0 ? `${piecesText(pieces)} · Total ${pesos(total)}` : 'Sin productos todavía. El total se confirma al revisar.',
        }),
      });
    },

    /**
     * Paso 2 (RF-2, RF-3, DT-7, DT-12): resumen con los precios vigentes, pagos (uno por forma, hasta tres),
     * efectivo recibido y cambio (lo calcula el servidor; no se guarda, P-5) y, para quien gestiona, la
     * captura diferida (DA-6). La clave del envío y el total visto van ocultos (DT-3, CA-10).
     */
    saleCheckout({
      context,
      preview,
      variantNames,
      paymentMethods,
      lines,
      requestId,
      values,
      changeCents,
      errors = {},
      priceChanged = false,
      cashOpen = true,
    }: {
      context: PageContext;
      preview: SalePreviewAnyResponse;
      variantNames: ReadonlyMap<number, string>;
      /** Formas activas del catálogo, en su orden (PT-8). */
      paymentMethods: readonly PosPaymentMethod[];
      lines: readonly PosLine[];
      requestId: string;
      values: Readonly<Record<string, string>>;
      changeCents: number | null;
      errors?: Record<string, string>;
      priceChanged?: boolean;
      /** La caja está abierta (REQ-F-057, PT-2): si no, el aviso «Abre la caja». */
      cashOpen?: boolean;
    }): SafeHtml {
      const hidden = [
        render('partials/hidden', { name: 'negocio', value: preview.business }),
        render('partials/hidden', { name: 'clave', value: requestId }),
        render('partials/hidden', { name: 'total', value: String(preview.totalCents) }),
        ...lines.flatMap((line, index) => [
          render('partials/hidden', { name: `l.${index}.u`, value: line.unitKey }),
          render('partials/hidden', { name: `l.${index}.q`, value: String(line.quantity) }),
          render('partials/hidden', { name: `l.${index}.v`, value: line.variantItemId === null ? '' : String(line.variantItemId) }),
        ]),
      ];
      const lineRows = preview.lines.map((line) => {
        const variantId = lines[line.index]?.variantItemId ?? null;
        const variant = variantId === null ? null : (variantNames.get(variantId) ?? null);
        const base = line.unitLabel ? `${line.productName} · ${line.unitLabel}` : line.productName;
        return render('partials/sale-summary-line', { name: variant ? `${base} · ${variant}` : base, unitPrice: pesos(line.unitPriceCents), quantity: line.quantity, amount: pesos(line.amountCents) });
      });
      const payments = paymentMethods.map(({ code, name }) =>
        input(paymentField(code), name, values[paymentField(code)] ?? '', errors[paymentField(code)], null, [
          ['inputmode', 'decimal'],
          ['autocomplete', 'off'],
          ['placeholder', '0.00'],
          ['data-sale-payment', true],
        ]),
      );
      // Propina (DT-T2-15): las sugeridas las calcula la API; un importe elegido que ya no es una sugerencia (el
      // total cambió) se muestra como monto libre.
      const suggestions = preview.tipSuggestions;
      const rawChoice = values[TIP_FIELD] ?? '0';
      const tipCents = tipFromValues(values) ?? 0;
      const knownChoice = rawChoice === '0' || rawChoice === TIP_FREE || suggestions.some((entry) => String(entry.amountCents) === rawChoice);
      const choice = knownChoice ? rawChoice : TIP_FREE;
      const freeValue = knownChoice ? (values[TIP_FREE_FIELD] ?? '') : tipCents > 0 ? pesosInput(tipCents) : '';
      const tipOption = (value: string, label: string, cents: number) => render('partials/tip-option', { value, label, cents, checked: choice === value ? render('partials/checked') : none() });
      const tipMethod = values[TIP_METHOD_FIELD] ?? paymentMethods[0]?.code ?? '';
      const tipError = errors[TIP_FIELD];
      const confirmError = errors[TIP_CONFIRM_FIELD];
      const tipBlock = render('partials/sale-tip', {
        id: fieldId(TIP_FIELD),
        describedBy: tipError ? ` ${fieldId(TIP_FIELD)}-error` : '',
        error: fieldError(fieldId(TIP_FIELD), tipError),
        options: join([
          tipOption('0', 'Sin propina', 0),
          ...suggestions.map((entry) => tipOption(String(entry.amountCents), `${entry.percent} % (${pesos(entry.amountCents)})`, entry.amountCents)),
          tipOption(TIP_FREE, 'Monto libre', -1),
        ]),
        fields: join([
          input(TIP_FREE_FIELD, 'Monto libre (pesos)', freeValue, errors[TIP_FREE_FIELD], 'Solo si elegiste «Monto libre».', [['inputmode', 'decimal'], ['autocomplete', 'off'], ['placeholder', '0.00'], ['data-tip-free', true]]),
          (() => {
            const id = fieldId(TIP_METHOD_FIELD);
            const error = errors[TIP_METHOD_FIELD];
            return render('partials/field-select', {
              id,
              name: TIP_METHOD_FIELD,
              label: 'Se deja en',
              span: '',
              attrs: attrs([...aria(id, error, true)]),
              options: join(paymentMethods.map(({ code, name }) => render('partials/option', { value: code, label: name, selected: code === tipMethod ? render('partials/selected') : none() }))),
              help: render('partials/field-help', { id: `${id}-help`, text: 'La forma de pago en la que el cliente deja la propina; tiene que ser una de las que paga.' }),
              error: fieldError(id, error),
            });
          })(),
          ...(confirmError || values[TIP_CONFIRM_FIELD] === 'on'
            ? [
                (() => {
                  const id = fieldId(TIP_CONFIRM_FIELD);
                  return render('partials/field-checkbox', {
                    id,
                    name: TIP_CONFIRM_FIELD,
                    label: 'Confirmo que la propina es mayor que el total de la venta',
                    span: 'sm:col-span-2',
                    checked: values[TIP_CONFIRM_FIELD] === 'on' ? render('partials/checked') : none(),
                    attrs: attrs(aria(id, confirmError)),
                    help: none(),
                    error: fieldError(id, confirmError),
                  });
                })(),
              ]
            : []),
        ]),
      });
      const due = preview.totalCents + tipCents;
      const paid = paymentMethods.reduce((sum, { code }) => sum + (parsePesos(values[paymentField(code)]) ?? 0), 0);
      const difference = paid - due;
      const what = tipCents > 0 ? 'el total más la propina' : 'el total';
      const balance = paid === 0 ? 'Escribe al menos un pago.' : difference === 0 ? `Los pagos cuadran con ${what}.` : `Los pagos suman ${pesos(paid)}: ${difference < 0 ? `faltan ${pesos(-difference)}` : `sobran ${pesos(difference)}`}.`;
      const manager = SALES_MANAGER_ROLES.includes(context.user.role);
      const late = manager
        ? render('partials/sale-late', {
            help: 'Solo para registrar una venta que ya ocurrió (hasta 31 días atrás, nunca en el futuro). Con fecha y hora, la nota es obligatoria. Déjalo vacío para registrarla ahora.',
            fields: join([
              input(LATE_DATE_FIELD, 'Fecha y hora de la venta', values[LATE_DATE_FIELD] ?? '', errors[LATE_DATE_FIELD], 'Hora del negocio.', [['type', 'datetime-local']]),
              (() => {
                const id = fieldId(LATE_NOTE_FIELD);
                const error = errors[LATE_NOTE_FIELD];
                return render('partials/field-textarea', {
                  id,
                  name: LATE_NOTE_FIELD,
                  label: 'Nota de la captura diferida',
                  optional: '',
                  value: values[LATE_NOTE_FIELD] ?? '',
                  attrs: attrs([['maxlength', LATE_NOTE_MAX], ...aria(id, error, true)]),
                  help: render('partials/field-help', { id: `${id}-help`, text: `Por qué se registra con otra fecha. Máximo ${LATE_NOTE_MAX} caracteres.` }),
                  error: fieldError(id, error),
                });
              })(),
            ]),
          })
        : none();

      // Una sola alerta con foco: el precio cambiado, la suma de pagos o la lista de errores.
      const labelOf: Record<string, string> = {
        ...Object.fromEntries(paymentMethods.map(({ code, name }) => [paymentField(code), `Pago en ${name}`])),
        [RECEIVED_FIELD]: 'Efectivo recibido',
        [TIP_FIELD]: 'Propina',
        [TIP_FREE_FIELD]: 'Monto libre de la propina',
        [TIP_METHOD_FIELD]: 'Se deja en',
        [TIP_CONFIRM_FIELD]: 'Confirmación de la propina',
        [LATE_DATE_FIELD]: 'Fecha y hora de la venta',
        [LATE_NOTE_FIELD]: 'Nota de la captura diferida',
      };
      const { payments: paymentsError, ...rest } = errors;
      const items = Object.entries(rest).map(([name, message]) => (labelOf[name] ? { href: fieldId(name), text: `${labelOf[name]}: ${message}` } : { href: '', text: message }));
      const notices: SafeHtml[] = [];
      if (priceChanged) {
        notices.push(alert('warning', 'Un precio cambió mientras capturabas la venta.', ['El resumen ya muestra los precios y el total vigentes. Revisa los pagos antes de confirmar.'], items));
      } else if (paymentsError) {
        notices.push(alert('error', 'Los pagos no cuadran con el total.', [paymentsError], [{ href: fieldId(paymentField('efectivo')), text: 'Ir a los pagos' }, ...items]));
      } else if (items.length > 0) {
        notices.push(alert('error', 'No se registró la venta: corrige lo marcado.', [], items));
      }
      // PT-2: sin caja abierta no se vende (la captura diferida de quien gestiona sí). Va después de los errores; el
      // enlace abre otra pestaña para no perder la venta que se está cobrando.
      if (!cashOpen) notices.push(cashClosedAlert(manager));

      return page({
        title: 'Cobrar venta',
        context,
        section: 'sales',
        body: render('pages/sale-checkout', {
          backHref: SALES_PATH,
          steps: steps(2),
          notices: join(notices),
          action: SALE_CHECKOUT_PATH,
          totalCents: preview.totalCents,
          csrfToken: context.csrfToken,
          hidden: join(hidden),
          businessName: BUSINESS_LABELS[preview.business],
          lines: join(lineRows),
          total: pesos(preview.totalCents),
          payments: join(payments),
          tip: tipBlock,
          due: render('partials/sale-due', { total: pesos(preview.totalCents), tip: pesos(tipCents), due: pesos(due) }),
          balance,
          received: input(RECEIVED_FIELD, 'Efectivo recibido (opcional)', values[RECEIVED_FIELD] ?? '', errors[RECEIVED_FIELD], 'Lo que entrega el cliente en efectivo; no se guarda.', [
            ['inputmode', 'decimal'],
            ['autocomplete', 'off'],
            ['placeholder', '0.00'],
            ['data-sale-received', true],
          ]),
          receivedId: fieldId(RECEIVED_FIELD),
          cashId: fieldId(paymentField('efectivo')),
          change: changeCents === null ? '—' : pesos(changeCents),
          late,
        }),
      });
    },

    /**
     * La API no respondió (RF-11): nada se perdió. El formulario reenvía lo mismo con «Reintentar»; si la
     * venta ya se había registrado, la clave del envío evita duplicarla (CA-10). Sin sesión comprobada, la
     * página va sin cabecera.
     */
    saleRetry({ context, action, actionValue, fields }: { context?: PageContext | undefined; action: string; actionValue: string; fields: readonly [string, string][] }): SafeHtml {
      return page({
        title: 'Venta sin registrar',
        context,
        section: 'sales',
        body: render('pages/sale-retry', {
          backHref: SALES_PATH,
          title: actionValue === 'confirm' ? 'Venta sin registrar' : 'No se pudo revisar la venta',
          notice: alert('error', 'No se pudo conectar con el sistema.', [
            actionValue === 'confirm'
              ? 'La venta no se confirmó. Tus datos siguen aquí: pulsa «Reintentar» en unos segundos. Si la venta ya se había registrado, no se duplica.'
              : 'Tus datos siguen aquí: pulsa «Reintentar» en unos segundos.',
          ]),
          action,
          actionValue,
          hidden: join(fields.map(([name, value]) => render('partials/hidden', { name, value }))),
        }),
      });
    },
  };
}

export type SalePosViews = ReturnType<typeof createSalePosViews>;
