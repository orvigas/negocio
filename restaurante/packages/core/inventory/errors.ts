/**
 * Errores de dominio del inventario (REQ-F-049). La `api` los traduce a 404, 409 y 422; cualquier
 * otro error de la base de datos llega como DatabaseUnavailableError (503).
 */

/** Errores por campo (422). La clave '' es un error general. */
export type FieldErrors = Record<string, string>;

export class InventoryError extends Error {}

export class InventoryValidationError extends InventoryError {
  readonly fields: FieldErrors;

  constructor(fields: FieldErrors) {
    super('Datos del inventario inválidos');
    this.name = 'InventoryValidationError';
    this.fields = fields;
  }
}

export class ItemNotFoundError extends InventoryError {
  constructor() {
    super('Artículo no encontrado');
    this.name = 'ItemNotFoundError';
  }
}

export class CategoryNotFoundError extends InventoryError {
  constructor() {
    super('Categoría no encontrada');
    this.name = 'CategoryNotFoundError';
  }
}

export interface InventoryConflictInfo {
  id: number;
  version: number;
  updatedAt: Date;
  updatedBy: string | null;
}

/** La versión enviada ya no es la vigente (RF-8, CA-9). */
export class InventoryConflictError extends InventoryError {
  readonly current: InventoryConflictInfo;

  constructor(current: InventoryConflictInfo) {
    super('El artículo cambió mientras se editaba');
    this.name = 'InventoryConflictError';
    this.current = current;
  }
}

/** Otro artículo activo ya usa el nombre (carrera en el alta, o reactivación). */
export class ItemNameTakenError extends InventoryError {
  constructor() {
    super('Ya hay un artículo activo con ese nombre.');
    this.name = 'ItemNameTakenError';
  }
}

/** El SKU ya se asignó alguna vez a otro artículo (PV-14, DT-3). */
export class SkuTakenError extends InventoryError {
  constructor() {
    super('Ese SKU ya se usó en otro artículo.');
    this.name = 'SkuTakenError';
  }
}

/** Otra categoría activa ya usa el nombre. */
export class CategoryNameTakenError extends InventoryError {
  constructor() {
    super('Ya hay una categoría activa con ese nombre.');
    this.name = 'CategoryNameTakenError';
  }
}

/** RN-4: la unidad base y los empaques no cambian si el artículo está en una receta o un movimiento. */
export class ItemLockedError extends InventoryError {
  constructor() {
    super('El artículo ya se usa en recetas o movimientos: su unidad base y sus empaques no se pueden cambiar. Inactívalo y crea otro.');
    this.name = 'ItemLockedError';
  }
}

/** RF-5: inactivar un padre con variantes activas exige confirmarlo. */
export class ItemHasActiveVariantsError extends InventoryError {
  readonly count: number;

  constructor(count: number) {
    super(`El artículo tiene ${count} ${count === 1 ? 'variante activa' : 'variantes activas'}: confirma que también se inactivan.`);
    this.name = 'ItemHasActiveVariantsError';
    this.count = count;
  }
}

/** No se crea ni se reactiva una variante de un padre inactivo. */
export class ParentInactiveError extends InventoryError {
  constructor() {
    super('El artículo padre está inactivo: reactívalo primero.');
    this.name = 'ParentInactiveError';
  }
}

/** No se asigna una categoría inactiva ni se reactiva un artículo con su categoría inactiva. */
export class CategoryInactiveError extends InventoryError {
  constructor() {
    super('La categoría está inactiva: reactívala o elige otra.');
    this.name = 'CategoryInactiveError';
  }
}

/** RF-6, CA-13: no se inactiva una categoría que usan artículos activos. */
export class CategoryInUseError extends InventoryError {
  readonly count: number;

  constructor(count: number) {
    super(`La ${count === 1 ? 'usa 1 artículo activo' : `usan ${count} artículos activos`}.`);
    this.name = 'CategoryInUseError';
    this.count = count;
  }
}

// --- Recetas (REQ-F-050, T2) -----------------------------------------------------------------

/** RN-T2-2: solo un Intermedio o un Compuesto que no es padre lleva receta (409 RECIPE_NOT_ALLOWED). */
export class RecipeNotAllowedError extends InventoryError {
  constructor() {
    super('Solo un artículo Intermedio o Compuesto (que no sea padre) lleva receta.');
    this.name = 'RecipeNotAllowedError';
  }
}

/** Un artículo inactivo no admite versiones nuevas de su receta (409 RECIPE_ITEM_INACTIVE); sí se puede cerrar. */
export class RecipeItemInactiveError extends InventoryError {
  constructor() {
    super('El artículo está inactivo: no admite versiones nuevas de su receta.');
    this.name = 'RecipeItemInactiveError';
  }
}

export class RecipeVersionNotFoundError extends InventoryError {
  constructor() {
    super('Versión de receta no encontrada');
    this.name = 'RecipeVersionNotFoundError';
  }
}

export interface RecipeVersionInfo {
  id: number;
  number: number;
  validFrom: Date;
  createdByName: string;
}

/**
 * C-4, RF-9: la versión de partida ya no es la vigente (409 RECIPE_VERSION_CONFLICT). `current` es la
 * vigente (null si el artículo ya no tiene receta vigente o si no se pudo leer tras un choque).
 */
export class RecipeVersionConflictError extends InventoryError {
  readonly current: RecipeVersionInfo | null;

  constructor(current: RecipeVersionInfo | null) {
    super('La receta cambió mientras se editaba');
    this.name = 'RecipeVersionConflictError';
    this.current = current;
  }
}

/** RN-5, RF-5: la receta se contendría a sí misma (422 RECIPE_CYCLE). `path`: nombres, del artículo a sí mismo. */
export class RecipeCycleError extends InventoryError {
  readonly path: string[];

  constructor(path: string[]) {
    super(`La receta se contendría a sí misma: ${path.join(' → ')}.`);
    this.name = 'RecipeCycleError';
    this.path = path;
  }
}

/**
 * RF-5: más niveles de recetas anidadas de los permitidos (422 RECIPE_TOO_DEEP). Con la cadena más
 * larga, por nombre (REQ-F-054, RF-2): `path` desde el artículo hacia abajo (como el ciclo) y `usedBy`
 * desde quien lo usa directamente hacia arriba.
 */
export class RecipeTooDeepError extends InventoryError {
  readonly depth: number;
  readonly max: number;
  readonly path: string[];
  readonly usedBy: string[];

  constructor(depth: number, max: number, path: string[], usedBy: string[]) {
    super(`Las recetas quedarían anidadas en ${depth} niveles; el máximo es ${max}.`);
    this.name = 'RecipeTooDeepError';
    this.depth = depth;
    this.max = max;
    this.path = path;
    this.usedBy = usedBy;
  }
}

/** RF-7, CA-10: inactivar un artículo usado en recetas vigentes exige confirmarlo (409 ITEM_IN_ACTIVE_RECIPES). */
export class ItemInActiveRecipesError extends InventoryError {
  readonly recipes: { itemId: number; name: string }[];

  constructor(recipes: { itemId: number; name: string }[]) {
    super(`Se usa en ${recipes.length === 1 ? '1 receta vigente' : `${recipes.length} recetas vigentes`}: confirma que se inactiva igualmente.`);
    this.name = 'ItemInActiveRecipesError';
    this.recipes = recipes;
  }
}

/** Otra escritura del inventario retiene el candado más de lo que se espera (503 INVENTORY_BUSY). */
export class InventoryBusyError extends InventoryError {
  constructor() {
    super('El inventario está ocupado con otra escritura: inténtalo de nuevo.');
    this.name = 'InventoryBusyError';
  }
}

/** Proveedor inexistente (REQ-F-051, RF-1). */
export class SupplierNotFoundError extends InventoryError {
  constructor() {
    super('Proveedor no encontrado');
    this.name = 'SupplierNotFoundError';
  }
}

/** La versión enviada del proveedor ya no es la vigente (RF-1, CA-22). */
export class SupplierConflictError extends InventoryError {
  readonly current: InventoryConflictInfo;

  constructor(current: InventoryConflictInfo) {
    super('El proveedor cambió mientras se editaba');
    this.name = 'SupplierConflictError';
    this.current = current;
  }
}

/** Otro proveedor activo ya usa el nombre (carrera en el alta o la edición, o reactivación). */
export class SupplierNameTakenError extends InventoryError {
  constructor() {
    super('Ya hay un proveedor activo con ese nombre.');
    this.name = 'SupplierNameTakenError';
  }
}

/** Documento del Kardex inexistente (REQ-F-051). */
export class DocumentNotFoundError extends InventoryError {
  constructor() {
    super('Documento no encontrado');
    this.name = 'DocumentNotFoundError';
  }
}

/** RN-T3-8: el artículo ya tiene movimientos vigentes; un saldo inicial no procede. */
export class InitialBalanceNotAllowedError extends InventoryError {
  readonly items: { itemId: number; name: string }[];

  constructor(items: { itemId: number; name: string }[]) {
    super('El artículo ya tiene movimientos: corrige su existencia con un ajuste.');
    this.name = 'InitialBalanceNotAllowedError';
    this.items = items;
  }
}

/** RN-T3-6: el documento ya se revirtió. */
export class AlreadyReversedError extends InventoryError {
  readonly reversalId: number | null;

  constructor(reversalId: number | null) {
    super('El documento ya se revirtió.');
    this.name = 'AlreadyReversedError';
    this.reversalId = reversalId;
  }
}

/** RN-T3-6: una reversión no se revierte. */
export class ReversalNotReversibleError extends InventoryError {
  constructor() {
    super('Una reversión no se puede revertir.');
    this.name = 'ReversalNotReversibleError';
  }
}

/** DT-T3-3: una compra con devoluciones vigentes no se revierte hasta revertir esas devoluciones. */
export class DocumentHasReturnsError extends InventoryError {
  readonly returnIds: number[];

  constructor(returnIds: number[]) {
    super(`Revierte primero ${returnIds.length === 1 ? 'la devolución' : 'las devoluciones'} ${returnIds.map((id) => `#${id}`).join(', ')}.`);
    this.name = 'DocumentHasReturnsError';
    this.returnIds = returnIds;
  }
}

/** RF-6: solo se devuelve desde una compra. */
export class DocumentNotReturnableError extends InventoryError {
  constructor() {
    super('Solo se puede devolver mercancía de una compra.');
    this.name = 'DocumentNotReturnableError';
  }
}

/** RF-6: la compra ya se revirtió; no admite devoluciones. */
export class DocumentReversedError extends InventoryError {
  constructor() {
    super('La compra ya se revirtió: no admite devoluciones.');
    this.name = 'DocumentReversedError';
  }
}

/** DT-14: la misma clave de idempotencia llegó con otro contenido. */
export class IdempotencyKeyReusedError extends InventoryError {
  constructor() {
    super('Esa clave de envío ya se usó con otros datos.');
    this.name = 'IdempotencyKeyReusedError';
  }
}

/** Choque con la clave única de idempotencia (carrera entre dos envíos): el store la lanza y core la resuelve. */
export class IdempotencyRaceError extends InventoryError {
  constructor() {
    super('Otro envío con la misma clave se registró a la vez.');
    this.name = 'IdempotencyRaceError';
  }
}

/** REQ-F-052 (PV-T4-3): un conteo aplicado no se revierte; se corrige con un ajuste. */
export class CountNotReversibleError extends InventoryError {
  constructor() {
    super('Un conteo aplicado no se revierte: corrige la existencia con un ajuste.');
    this.name = 'CountNotReversibleError';
  }
}

/** REQ-F-056 (RF-8): un documento `venta` solo se revierte anulando su venta, nunca desde el Kardex. */
export class SaleDocumentNotReversibleError extends InventoryError {
  constructor() {
    super('Este documento es de una venta: anula la venta desde Ventas para devolver su inventario.');
    this.name = 'SaleDocumentNotReversibleError';
  }
}

/** REQ-F-052 (RN-T4-1 y CA-3): el Intermedio no tiene receta vigente; no se puede registrar un lote. */
export class NoActiveRecipeError extends InventoryError {
  constructor() {
    super('El artículo no tiene receta vigente: crea o reabre su receta antes de registrar un lote.');
    this.name = 'NoActiveRecipeError';
  }
}

/** REQ-F-052: la receta cambió entre la vista previa y el registro del lote; hay que revisarla de nuevo. */
export class RecipeVersionChangedError extends InventoryError {
  readonly currentVersionId: number;

  constructor(currentVersionId: number) {
    super('La receta cambió mientras revisabas el lote: revisa la vista previa con la versión vigente.');
    this.name = 'RecipeVersionChangedError';
    this.currentVersionId = currentVersionId;
  }
}

/** REQ-F-052 (RN-T4-2 y D-SF-2): hay ingredientes sin costo y el lote no trae la confirmación del aviso. */
export class IncompleteCostUnconfirmedError extends InventoryError {
  /** Nombres de los ingredientes sin costo (nunca importes). */
  readonly missing: string[];

  constructor(missing: string[]) {
    super('Algunos ingredientes no tienen costo: confirma que quieres registrar el lote con el costo incompleto.');
    this.name = 'IncompleteCostUnconfirmedError';
    this.missing = missing;
  }
}

/** REQ-F-052 (RF-T4-4): el conteo no existe. */
export class CountNotFoundError extends InventoryError {
  constructor() {
    super('Conteo no encontrado');
    this.name = 'CountNotFoundError';
  }
}

/** REQ-F-052 (RN-T4-4 y PV-T4-4): ya hay un conteo abierto; `countId` es el abierto (null si no se pudo leer). */
export class CountAlreadyOpenError extends InventoryError {
  readonly countId: number | null;

  constructor(countId: number | null) {
    super('Ya hay un conteo abierto: termínalo o cancélalo antes de abrir otro.');
    this.name = 'CountAlreadyOpenError';
    this.countId = countId;
  }
}

/** REQ-F-052 (RN-T4-4): un conteo aplicado o cancelado ya no se modifica. */
export class CountClosedError extends InventoryError {
  constructor() {
    super('El conteo ya está cerrado (aplicado o cancelado): no se puede modificar.');
    this.name = 'CountClosedError';
  }
}
