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
