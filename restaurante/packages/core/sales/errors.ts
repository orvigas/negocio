/**
 * Errores de dominio de ventas (REQ-F-056). La `api` los traduce a 404, 409 y 422. Los del inventario
 * (InventoryBusyError: 503) y DatabaseUnavailableError (503) llegan tal cual.
 */

export type SaleFieldErrors = Record<string, string>;

export class SaleError extends Error {}

/** Errores por campo y por línea (`lines.N.campo`, `payments.N.campo`); 422. */
export class SaleValidationError extends SaleError {
  readonly fields: SaleFieldErrors;

  constructor(fields: SaleFieldErrors) {
    super('Datos de la venta inválidos');
    this.name = 'SaleValidationError';
    this.fields = fields;
  }
}

export class SaleNotFoundError extends SaleError {
  constructor() {
    super('Venta no encontrada');
    this.name = 'SaleNotFoundError';
  }
}

/** DT-7: el total que vio el cajero ya no es el vigente (cambió un precio). */
export class SalePriceChangedError extends SaleError {
  readonly totalCents: number;

  constructor(totalCents: number) {
    super('Un precio cambió mientras capturabas la venta: revisa el total y los pagos.');
    this.name = 'SalePriceChangedError';
    this.totalCents = totalCents;
  }
}

/** DT-3: la misma clave de envío llegó con otra venta. */
export class SaleKeyReusedError extends SaleError {
  readonly folio: number;

  constructor(folio: number) {
    super(`Esta venta ya se registró (folio ${folio}): empieza una venta nueva.`);
    this.name = 'SaleKeyReusedError';
    this.folio = folio;
  }
}

/** RF-8 y CA-16: la venta ya está anulada. */
export class SaleAlreadyCancelledError extends SaleError {
  constructor() {
    super('La venta ya está anulada.');
    this.name = 'SaleAlreadyCancelledError';
  }
}

/** RF-1: otro usuario cambió el enlace de la unidad desde que se abrió el formulario. */
export class SaleLinkConflictError extends SaleError {
  readonly current: { version: number } | null;

  constructor(current: { version: number } | null) {
    super('Otro usuario cambió este enlace: revisa el valor vigente antes de guardar.');
    this.name = 'SaleLinkConflictError';
    this.current = current;
  }
}

/** RF-7 y RF-9: el usuario no puede ver o hacer eso (403). La API comprueba el rol antes; esto es la regla del dominio. */
export class SaleForbiddenError extends SaleError {
  constructor(message: string) {
    super(message);
    this.name = 'SaleForbiddenError';
  }
}

/**
 * Caja (REQ-F-057). Heredan de SaleError: el store no los reintenta. La API los traduce: validación 422,
 * conflictos de estado 409 (DT-T2-20) y «no encontrado» 404.
 */
export class CashError extends SaleError {}

/** Errores por campo de la caja (`count.N`, `amountCents`, `reason`…); 422. */
export class CashValidationError extends CashError {
  readonly fields: SaleFieldErrors;

  constructor(fields: SaleFieldErrors) {
    super('Datos de la caja inválidos');
    this.name = 'CashValidationError';
    this.fields = fields;
  }
}

/** RN-T2-1: ya hay una sesión abierta. */
export class CashSessionOpenError extends CashError {
  readonly openedByName: string;
  readonly openedAt: Date;

  constructor(session: { openedByName: string; openedAt: Date }) {
    super('Ya hay una caja abierta.');
    this.name = 'CashSessionOpenError';
    this.openedByName = session.openedByName;
    this.openedAt = session.openedAt;
  }
}

/** D-T2-2: no hay una sesión abierta. */
export class CashSessionClosedError extends CashError {
  constructor() {
    super('La caja está cerrada: abre la caja para continuar.');
    this.name = 'CashSessionClosedError';
  }
}

/** PC-9: un Z cerró la sesión mientras se confirmaba la venta; no se escribió nada. */
export class CashClosedDuringSaleError extends CashError {
  constructor() {
    super('La caja se cerró: abre la caja y vuelve a cobrar.');
    this.name = 'CashClosedDuringSaleError';
  }
}

/** CA-T2-8: la sesión ya tiene su Z; no se recuenta. */
export class CashAlreadyCutError extends CashError {
  constructor() {
    super('Esta caja ya tiene su corte Z: no se puede volver a contar.');
    this.name = 'CashAlreadyCutError';
  }
}

/** DT-T2-13: el Z es de otra sesión que la abierta. */
export class CashSessionMismatchError extends CashError {
  constructor() {
    super('La caja que intentas cortar ya no es la abierta: recarga la página.');
    this.name = 'CashSessionMismatchError';
  }
}

/** La misma clave de envío llegó con otros datos. */
export class CashKeyReusedError extends CashError {
  constructor() {
    super('Este envío ya se registró con otros datos: recarga la página e inténtalo de nuevo.');
    this.name = 'CashKeyReusedError';
  }
}

export class CashCutNotFoundError extends CashError {
  constructor() {
    super('Corte no encontrado');
    this.name = 'CashCutNotFoundError';
  }
}

export class PaymentMethodNotFoundError extends CashError {
  constructor() {
    super('Forma de pago no encontrada');
    this.name = 'PaymentMethodNotFoundError';
  }
}

/** RN-T2-5: Efectivo no se desactiva ni cambia de modo. */
export class PaymentMethodProtectedError extends CashError {
  constructor(message: string) {
    super(message);
    this.name = 'PaymentMethodProtectedError';
  }
}

/** Otro usuario cambió la forma de pago o el fondo sugerido desde que se abrió el formulario. */
export class CashVersionConflictError extends CashError {
  constructor() {
    super('Otro usuario cambió este dato: revisa el valor vigente antes de guardar.');
    this.name = 'CashVersionConflictError';
  }
}
