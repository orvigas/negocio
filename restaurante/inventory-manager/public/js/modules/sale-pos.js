/**
 * Punto de venta (REQ-F-056, PR 3): mejoras con JavaScript. Sin ellas la venta se completa igual (el
 * servidor calcula el total al revisar y el cambio con «Calcular cambio»).
 *
 * - Botones menos y más de cada cantidad (`data-sale-step`, ocultos sin JS) junto al campo numérico.
 * - Paso 1 (`data-sale-products`): piezas y total estimado en vivo en `data-sale-summary`.
 * - Paso 2 (`data-sale-checkout`, con `data-total-cents`): cuánto falta o sobra en los pagos
 *   (`data-sale-balance`) y el cambio del efectivo (`data-sale-change`); el botón «Calcular cambio» se oculta.
 *
 * El total y el folio los decide siempre el servidor; esto solo ayuda a cobrar.
 */

const PESOS = /^\$?\s*(\d{1,7})(?:[.,](\d{1,2}))?$/;
const MAX_QUANTITY = 99;

/** Importe en pesos escrito por el cajero, en centavos; null vacío; NaN si no es válido. */
export function parsePesos(raw) {
  const text = String(raw ?? '').trim();
  if (text === '') return null;
  const match = PESOS.exec(text);
  if (!match) return Number.NaN;
  return Number(match[1]) * 100 + Number((match[2] ?? '').padEnd(2, '0'));
}

const pesos = (cents) => `${cents < 0 ? '-' : ''}$${(Math.abs(cents) / 100).toFixed(2)}`;
const quantityOf = (input) => (/^\d{1,2}$/.test(input.value.trim()) ? Number(input.value.trim()) : 0);

function updateSummary(form) {
  const output = form.querySelector('[data-sale-summary]');
  if (!output) return;
  let pieces = 0;
  let total = 0;
  for (const input of form.querySelectorAll('[data-sale-quantity]')) {
    const count = quantityOf(input);
    pieces += count;
    total += count * Number(input.dataset.priceCents ?? 0);
  }
  output.textContent = pieces > 0 ? `${pieces === 1 ? '1 pieza' : `${pieces} piezas`} · Total ${pesos(total)}` : 'Sin productos todavía. El total se confirma al revisar.';
}

function updateCheckout(form) {
  const totalCents = Number(form.dataset.totalCents ?? 0);
  let paid = 0;
  let valid = true;
  for (const input of form.querySelectorAll('[data-sale-payment]')) {
    const amount = parsePesos(input.value);
    if (Number.isNaN(amount)) valid = false;
    else paid += amount ?? 0;
  }
  const balance = form.querySelector('[data-sale-balance]');
  if (balance) {
    const difference = paid - totalCents;
    balance.textContent = !valid
      ? 'Revisa los importes: escribe pesos, por ejemplo 150 o 150.50.'
      : paid === 0
        ? 'Escribe al menos un pago.'
        : difference === 0
          ? 'Los pagos cuadran con el total.'
          : `Los pagos suman ${pesos(paid)}: ${difference < 0 ? `faltan ${pesos(-difference)}` : `sobran ${pesos(difference)}`}.`;
  }
  const change = form.querySelector('[data-sale-change]');
  if (change) {
    const cash = parsePesos(form.querySelector('[name="pago.efectivo"]')?.value);
    const received = parsePesos(form.querySelector('[data-sale-received]')?.value);
    change.textContent = cash !== null && received !== null && !Number.isNaN(cash) && !Number.isNaN(received) && received >= cash ? pesos(received - cash) : '—';
  }
}

/** @param {MouseEvent} event */
function handleClick(event) {
  const button = event.target instanceof Element ? event.target.closest('[data-sale-step]') : null;
  if (!button) return;
  const input = document.getElementById(button.getAttribute('aria-controls') ?? '');
  if (!(input instanceof HTMLInputElement)) return;
  const next = Math.min(MAX_QUANTITY, Math.max(0, quantityOf(input) + Number(button.dataset.saleStep)));
  input.value = next === 0 ? '' : String(next);
  input.dispatchEvent(new Event('input', { bubbles: true }));
}

/** @param {Event} event */
function handleInput(event) {
  const form = event.target instanceof Element ? event.target.closest('form') : null;
  if (!form) return;
  if (form.matches('[data-sale-products]')) updateSummary(form);
  if (form.matches('[data-sale-checkout]')) updateCheckout(form);
}

/** Activa las mejoras en `root`. Devuelve una función para retirarlas. */
export function initSalePos(root = document) {
  for (const button of root.querySelectorAll('[data-sale-step]')) button.hidden = false;
  for (const button of root.querySelectorAll('[data-sale-change-button]')) button.hidden = true;
  for (const form of root.querySelectorAll('[data-sale-checkout]')) updateCheckout(form);
  root.addEventListener('click', handleClick);
  root.addEventListener('input', handleInput);
  return () => {
    root.removeEventListener('click', handleClick);
    root.removeEventListener('input', handleInput);
  };
}
