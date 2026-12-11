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

/**
 * Mesas y cuentas (REQ-F-058). Heredan de SaleError: el store no los reintenta. La API los traduce: validación
 * 422, «no encontrado» 404 y conflictos de estado 409.
 */
export class TabError extends SaleError {}

/** Errores por campo de las mesas o de la cuenta (`name`, `lines.N.campo`, `reason`…); 422. */
export class TabValidationError extends TabError {
  readonly fields: SaleFieldErrors;

  constructor(fields: SaleFieldErrors) {
    super('Datos de la cuenta inválidos');
    this.name = 'TabValidationError';
    this.fields = fields;
  }
}

export class TableNotFoundError extends TabError {
  constructor() {
    super('Mesa no encontrada');
    this.name = 'TableNotFoundError';
  }
}

export class TabNotFoundError extends TabError {
  constructor() {
    super('Cuenta no encontrada');
    this.name = 'TabNotFoundError';
  }
}

/** El comensal o la línea no son de esta cuenta (o el comensal está quitado). */
export class TabItemNotFoundError extends TabError {
  constructor(message: string) {
    super(message);
    this.name = 'TabItemNotFoundError';
  }
}

/** RN-58-1 y CA-58-3: la mesa ya tiene una cuenta abierta. */
export class TableOccupiedError extends TabError {
  readonly tableName: string;

  constructor(tableName: string) {
    super(`La ${tableName} ya tiene una cuenta abierta: elige otra mesa o entra en su cuenta.`);
    this.name = 'TableOccupiedError';
    this.tableName = tableName;
  }
}

export class TableInactiveError extends TabError {
  constructor(tableName: string) {
    super(`La ${tableName} está inactiva: elige otra mesa.`);
    this.name = 'TableInactiveError';
  }
}

/** RF-58-1: no se desactiva una mesa con una cuenta abierta. */
export class TableHasOpenTabError extends TabError {
  constructor() {
    super('La mesa tiene una cuenta abierta: cóbrala, muévela o cancélala antes de desactivar la mesa.');
    this.name = 'TableHasOpenTabError';
  }
}

/** Otro usuario cambió la mesa desde que se abrió el formulario. */
export class TableVersionConflictError extends TabError {
  constructor() {
    super('Otro usuario cambió esta mesa: revisa el valor vigente antes de guardar.');
    this.name = 'TableVersionConflictError';
  }
}

/** La cuenta ya está cerrada o cancelada. */
export class TabNotOpenError extends TabError {
  constructor() {
    super('La cuenta ya no está abierta.');
    this.name = 'TabNotOpenError';
  }
}

/** DT-58-4: la cuenta o el comensal cambiaron desde que se vio la pantalla; no se escribió nada. */
export class TabChangedError extends TabError {
  constructor() {
    super('La cuenta cambió mientras la veías: revisa la cuenta vigente y vuelve a intentarlo.');
    this.name = 'TabChangedError';
  }
}

/** RF-58-8: el comensal ya está cobrado; sus líneas quedan bloqueadas. */
export class DinerChargedError extends TabError {
  constructor() {
    super('Ese comensal ya está cobrado: sus líneas ya no se cambian.');
    this.name = 'DinerChargedError';
  }
}

/** RF-58-6 y CA-58-10: una cuenta con algún comensal cobrado no se cancela. */
export class TabHasChargedDinersError extends TabError {
  constructor() {
    super('La cuenta tiene comensales cobrados: no se puede cancelar.');
    this.name = 'TabHasChargedDinersError';
  }
}

/** La misma clave de envío llegó con otra apertura. */
export class TabKeyReusedError extends TabError {
  constructor() {
    super('Este envío ya se registró con otros datos: recarga la página e inténtalo de nuevo.');
    this.name = 'TabKeyReusedError';
  }
}

/** DT-58-8: cancelar una cuenta con consumo es de quien gestiona (403). */
export class TabForbiddenError extends TabError {
  constructor(message: string) {
    super(message);
    this.name = 'TabForbiddenError';
  }
}
