import type { InventoryCategory } from './category-schema.ts';
import type { CountLine, InventoryCount, NewInventoryCount } from './count-schema.ts';
import type { InventoryItem, ItemType } from './item-schema.ts';
import type { KardexDocument, KardexMovement, NewKardexDocument, NewKardexMovement, StockRow } from './kardex-schema.ts';
import type { NewRecipeVersion, RecipeUsage, RecipeVersion } from './recipe-schema.ts';
import type { Supplier } from './supplier-schema.ts';

/**
 * Store del catálogo de inventario (REQ-F-049): contrato que implementan Prisma/MySQL
 * (packages/db/src/prisma-inventory-store.ts) y la memoria (memory-inventory-store.ts), acciones del
 * historial y forma de las consultas. Las reglas viven en inventory-repository.ts.
 *
 * El store mantiene las claves únicas: `active_name_key` (= nameKey mientras está activo) de artículos
 * y categorías, y el registro de SKU. Si una escritura choca con ellas (carrera entre dos peticiones),
 * lanza ItemNameTakenError, CategoryNameTakenError, SkuTakenError o SupplierNameTakenError.
 */

export const INVENTORY_ACTIONS = Object.freeze({
  CREATE: 'create',
  UPDATE: 'update',
  OVERWRITE_AFTER_CONFLICT: 'overwrite_after_conflict',
  DEACTIVATE: 'deactivate',
  REACTIVATE: 'reactivate',
  /** Una variante toma la categoría que cambió en su padre (RF-5). */
  INHERIT: 'inherit',
} as const);
export type InventoryAction = (typeof INVENTORY_ACTIONS)[keyof typeof INVENTORY_ACTIONS];

/** Acciones del historial de una receta (REQ-F-050): entity 'recipe', entityId = artículo producido. */
export const RECIPE_ACTIONS = Object.freeze({
  NEW_VERSION: 'new_version',
  CLOSE: 'close',
} as const);
export type RecipeAction = (typeof RECIPE_ACTIONS)[keyof typeof RECIPE_ACTIONS];

export type InventoryEntity = 'item' | 'category' | 'recipe' | 'supplier';
/** Entidades cuyo historial se consulta con `history` (el de una receta son sus versiones). */
export type HistoryEntity = 'item' | 'category' | 'supplier';

export interface FieldChange {
  field: string;
  before: unknown;
  after: unknown;
}

export interface InventoryChangeEntry {
  at: Date;
  entity: InventoryEntity;
  entityId: number;
  action: InventoryAction | RecipeAction;
  /** null: el sistema (semilla de desarrollo o importación). */
  actorId: number | null;
  actorName: string;
  changes: FieldChange[];
}

export interface StoredInventoryChange extends Omit<InventoryChangeEntry, 'entity' | 'action'> {
  id: number;
  entity: HistoryEntity;
  action: InventoryAction;
}

export type NewItem = Omit<InventoryItem, 'id'>;
export type NewCategory = Omit<InventoryCategory, 'id'>;
export type NewSupplier = Omit<Supplier, 'id'>;

export const ITEM_STATUSES = Object.freeze(['active', 'inactive', 'all'] as const);
export type ItemStatus = (typeof ITEM_STATUSES)[number];

export interface ItemQuery {
  status: ItemStatus;
  type: ItemType | null;
  categoryId: number | null;
  /** Texto a buscar: contenido en el nombre (sin distinguir mayúsculas) o en un SKU del artículo. */
  q: string | null;
  /** REQ-F-053: true, solo los «Insumo clave»; null, todos. */
  keyInput: boolean | null;
  /** Desde 1. */
  page: number;
  pageSize: number;
}

export interface ItemListEntry extends InventoryItem {
  /** Número de variantes (activas e inactivas) si es padre; 0 si no. */
  variantCount: number;
}

/** Filtro de la lista de documentos (REQ-F-051, RF-9). */
export interface DocumentQuery {
  type: string | null;
  supplierId: number | null;
  page: number;
  pageSize: number;
  /** REQ-F-052 (DT-T4-2): solo documentos de estos tipos y las reversiones de esos documentos; null: todos. */
  scope: readonly string[] | null;
}

/** Filtro del Kardex filtrable (REQ-F-053, RF-T5-2): movimientos registrados en [from, to). */
export interface MovementReportQuery {
  from: Date;
  to: Date;
  itemId: number | null;
  categoryId: number | null;
  type: string | null;
  actorId: number | null;
  documentId: number | null;
  page: number;
  pageSize: number;
}

/** Filtro de las compras (REQ-F-053, RF-T5-4): fecha del hecho en [from, to] (`AAAA-MM-DD`). */
export interface PurchaseQuery {
  from: string;
  to: string;
  supplierId: number | null;
  /** Solo compras con una línea de este artículo. */
  itemId: number | null;
  page: number;
  pageSize: number;
}

/**
 * Suma por artículo de los movimientos de un tipo de documento con la fecha del hecho en [from, to] (REQ-F-053,
 * mermas y consumo, DT-T5-8). Con `reversed`, los de las reversiones de ese tipo (documento `reversion` cuya
 * fecha está en el rango y que revierte un documento de `documentType`, con su motivo si se indica).
 */
export interface MovementSumQuery {
  from: string;
  to: string;
  documentType: string;
  /** Motivo del documento (o del revertido); null: cualquiera. */
  reason: string | null;
  reversed: boolean;
  /**
   * Solo salidas (cantidad < 0) o solo entradas (> 0) del documento original; null: todas. Con `reversed`, el signo
   * es el del movimiento revertido (el de la reversión es el contrario): la reversión de una salida es una salida
   * revertida, y la de la entrada del Intermedio de un lote queda fuera igual que su entrada (DEF-002).
   */
  sign: 'negative' | 'positive' | null;
  itemId: number | null;
  categoryId: number | null;
  /** Autor del documento del periodo (el de la reversión, si `reversed`). */
  actorId: number | null;
  /** Solo artículos marcados como «Insumo clave». */
  keyInputOnly: boolean;
}

/** Suma de un artículo: cantidad (escala 3, con signo), Σ line_total de las líneas con importe (escala 4), líneas y líneas sin importe. */
export interface MovementSum {
  itemId: number;
  quantity: bigint;
  total: bigint;
  lines: number;
  uncosted: number;
}

export interface CategoryWithUsage extends InventoryCategory {
  activeItemCount: number;
}

export interface InventoryStoreReader {
  getItem(id: number): Promise<InventoryItem | null>;
  /** Variantes del padre, por nombre. */
  listVariants(parentId: number): Promise<InventoryItem[]>;
  /** Página de artículos ordenada por nombre, y el total que cumple los filtros. */
  listItems(query: ItemQuery): Promise<{ items: ItemListEntry[]; total: number }>;
  getCategory(id: number): Promise<InventoryCategory | null>;
  /** Todas las categorías, por nombre, con su número de artículos activos. */
  listCategories(): Promise<CategoryWithUsage[]>;
  /** Últimos `limit` cambios de la entidad, del más reciente al más antiguo. */
  history(entity: HistoryEntity, entityId: number, limit: number): Promise<StoredInventoryChange[]>;
  /**
   * RN-4: ¿el artículo tiene versiones de receta, aparece en una línea de cualquier versión (REQ-F-050)
   * o tiene movimientos (REQ-F-051, RN-T3-11)?
   */
  isInUse(itemId: number): Promise<boolean>;
  /** ¿El artículo tiene movimientos del Kardex (REQ-F-051, RN-T3-11)? Su existencia tiene `last_seq > 0`. */
  hasMovements(itemId: number): Promise<boolean>;
  /** Artículos con esos ids (los que no existen se omiten). */
  itemsByIds(ids: readonly number[]): Promise<InventoryItem[]>;
  /** Artículos que se pueden ofrecer como ingrediente (RN-T2-3): activos, de esos tipos y que no son padres; por nombre. */
  ingredientCandidates(types: readonly ItemType[]): Promise<InventoryItem[]>;
  /** Versiones vigentes de todas las recetas, con sus líneas por posición. */
  currentRecipes(): Promise<RecipeVersion[]>;
  /** Todas las versiones de la receta del artículo, de la más reciente a la más antigua. */
  recipeVersions(itemId: number): Promise<RecipeVersion[]>;
  recipeVersion(id: number): Promise<RecipeVersion | null>;
  /** Recetas vigentes con una línea que usa el artículo (RF-8, C-5), por nombre del artículo producido. */
  usedIn(itemId: number): Promise<RecipeUsage[]>;
  getSupplier(id: number): Promise<Supplier | null>;
  /** Proveedores con ese estado, por nombre (REQ-F-051, RF-1; son pocos: la búsqueda y la página las hace core). */
  listSuppliers(status: ItemStatus): Promise<Supplier[]>;

  // --- Kardex (REQ-F-051) ---
  /** Existencias de esos artículos (los que no tienen fila se omiten). */
  stockRows(itemIds: readonly number[]): Promise<Map<number, StockRow>>;
  /** Todas las existencias (unos cientos de filas: Existencias y el CPP de las recetas). */
  allStock(): Promise<StockRow[]>;
  documentById(id: number): Promise<KardexDocument | null>;
  documentByIdempotencyKey(key: string): Promise<KardexDocument | null>;
  /** Documentos con esos ids (los que no existen se omiten). Una consulta: Kardex del artículo (RF-8). */
  documentsByIds(ids: readonly number[]): Promise<KardexDocument[]>;
  /** Movimientos del documento, por línea. */
  documentMovements(documentId: number): Promise<KardexMovement[]>;
  /** Devoluciones de una compra, de la más antigua a la más reciente. */
  returnsOf(purchaseId: number): Promise<KardexDocument[]>;
  /** Página de documentos, del más reciente al más antiguo, y el total que cumple el filtro. */
  listDocuments(query: DocumentQuery): Promise<{ documents: KardexDocument[]; total: number }>;
  /** Página del Kardex de un artículo, del movimiento más reciente al más antiguo (por seq). */
  itemMovements(itemId: number, page: number, pageSize: number): Promise<{ movements: KardexMovement[]; total: number }>;
  /**
   * RN-T3-8: artículos con movimientos vigentes (de un documento no revertido que no es una reversión),
   * entre `itemIds` (null: todos).
   */
  itemsWithActiveMovements(itemIds: readonly number[] | null): Promise<Set<number>>;
  /** DT-T3-4: costo de la última compra no revertida del artículo, sin contar `excludeDocumentId`; null si no hay. */
  lastPurchaseCost(itemId: number, excludeDocumentId: number | null): Promise<bigint | null>;
  /** `inventory:verify`: hasta `limit` movimientos después de (itemId, seq), en orden de artículo y seq. */
  movementsAfter(itemId: number, seq: number, limit: number): Promise<KardexMovement[]>;
  /** `inventory:verify`: número de documentos. */
  countDocuments(): Promise<number>;

  // --- Reportes (REQ-F-053, T5; solo lectura) ---
  /** Página de movimientos que cumplen el filtro, en orden de registro (recorded_at, id), y el total. */
  reportMovements(query: MovementReportQuery): Promise<{ movements: KardexMovement[]; total: number }>;
  /**
   * Último movimiento de cada artículo registrado antes de `before` (el de mayor id, que es también el de mayor
   * seq), entre `itemIds` (null: todos). Valorización al cierre de un día y saldo inicial del Kardex filtrable.
   */
  lastMovementsBefore(before: Date, itemIds: readonly number[] | null): Promise<KardexMovement[]>;
  /** Página de compras del filtro, por fecha del hecho y después por id, y el total. */
  listPurchases(query: PurchaseQuery): Promise<{ documents: KardexDocument[]; total: number }>;
  /** Suma de `line_total` de los movimientos de cada documento (RN-T5-3); un documento sin importes vale 0. */
  documentLineTotals(documentIds: readonly number[]): Promise<Map<number, bigint>>;
  /** Líneas de compra del artículo con su documento, en orden de registro. */
  itemPurchases(itemId: number): Promise<{ movement: KardexMovement; document: KardexDocument }[]>;
  /** Autores de documentos (usuarios, no el sistema), con el nombre de su documento más reciente. */
  documentAuthors(): Promise<{ id: number; name: string }[]>;
  /** Mermas y consumo (REQ-F-053): sumas por artículo del filtro, por id de artículo. */
  sumMovements(query: MovementSumQuery): Promise<MovementSum[]>;
  /**
   * Escandallo a una fecha (REQ-F-053, DT-T5-10): versiones de receta vigentes en el instante anterior a `at`
   * (`valid_from < at` y `valid_to` nula o `>= at`), con sus líneas.
   */
  recipeVersionsAt(at: Date): Promise<RecipeVersion[]>;
  /** Escandallo a una fecha: cambios del historial de artículos posteriores a `at` (`at >= at`), del más antiguo al más reciente. */
  itemChangesSince(at: Date): Promise<StoredInventoryChange[]>;

  // --- Conteos físicos (REQ-F-052, RF-T4-4) ---
  getCount(id: number): Promise<InventoryCount | null>;
  /** El conteo abierto, o null (como mucho hay uno). */
  openCount(): Promise<InventoryCount | null>;
  /** Conteo que generó ese documento Conteo, o null. */
  countByDocumentId(documentId: number): Promise<InventoryCount | null>;
  /** Página de conteos, del más reciente al más antiguo, y el total. */
  listCounts(page: number, pageSize: number): Promise<{ counts: InventoryCount[]; total: number }>;
  /** Líneas capturadas del conteo (sin orden garantizado; core las ordena). */
  countLines(countId: number): Promise<CountLine[]>;
}

export interface InventoryStoreTx extends InventoryStoreReader {
  /** Id del artículo activo con esa clave de nombre, o null. */
  activeItemIdByNameKey(nameKey: string): Promise<number | null>;
  /** Inserta el artículo y, si no es padre, su existencia en 0 y sin costo (REQ-F-051, RF-12 y DT-T3-2). */
  insertItem(item: NewItem): Promise<InventoryItem>;
  /** Reemplaza el artículo completo (con sus empaques) si su versión vigente es `expectedVersion`; si no, false. */
  replaceItem(item: InventoryItem, expectedVersion: number): Promise<boolean>;
  /** Artículo al que se asignó el SKU (clave en mayúsculas), o null si nunca se usó. */
  skuOwner(skuKey: string): Promise<number | null>;
  registerSku(skuKey: string, itemId: number, at: Date): Promise<void>;
  activeCategoryIdByNameKey(nameKey: string): Promise<number | null>;
  insertCategory(category: NewCategory): Promise<InventoryCategory>;
  updateCategory(category: InventoryCategory): Promise<void>;
  countActiveItemsInCategory(categoryId: number): Promise<number>;
  addChange(entry: InventoryChangeEntry): Promise<void>;
  /** Id del proveedor activo con esa clave de nombre, o null. */
  activeSupplierIdByNameKey(nameKey: string): Promise<number | null>;
  insertSupplier(supplier: NewSupplier): Promise<Supplier>;
  /** Reemplaza el proveedor si su versión vigente es `expectedVersion`; si no, false. */
  replaceSupplier(supplier: Supplier, expectedVersion: number): Promise<boolean>;
  /**
   * Bloquea hasta el fin de la transacción las existencias de esos artículos, en orden ascendente de
   * id (DT-13), y crea la que falte (DT-T3-2: un artículo creado por una imagen anterior). La primera
   * escritura del Kardex y el cambio de unidad o de `inventoriable` (RN-T3-11) la toman antes de leer.
   */
  lockStock(itemIds: readonly number[]): Promise<void>;
  /**
   * Candado de recetas (REQ-F-050): la primera sentencia de toda escritura de recetas y de las
   * escrituras de artículos que consultan su uso. Serializa esas escrituras hasta el fin de la transacción.
   */
  lockRecipes(): Promise<void>;
  /** Inserta una versión vigente con sus líneas. */
  insertRecipeVersion(version: NewRecipeVersion): Promise<RecipeVersion>;
  /** Cierra la versión si sigue vigente (única escritura sobre una versión guardada); false si no lo era. */
  closeRecipeVersion(id: number, at: Date): Promise<boolean>;
  /** Bloquea el documento hasta el fin de la transacción (devolución y reversión). false si no existe. */
  lockDocument(id: number): Promise<boolean>;
  /**
   * Inserta un documento con sus movimientos (solo altas, RN-T3-9). Una clave de idempotencia repetida
   * lanza IdempotencyRaceError; una segunda reversión del mismo documento, AlreadyReversedError.
   */
  insertDocument(document: NewKardexDocument, movements: readonly NewKardexMovement[]): Promise<KardexDocument>;
  /** Guarda la existencia de esos artículos (la proyección del Kardex). */
  saveStock(rows: readonly StockRow[]): Promise<void>;
  /** Bloquea el conteo hasta el fin de la transacción (antes que las existencias). false si no existe. */
  lockCount(id: number): Promise<boolean>;
  /** Inserta un conteo abierto. Si ya hay uno abierto (clave única `open_slot`), lanza CountAlreadyOpenError. */
  insertCount(count: NewInventoryCount): Promise<InventoryCount>;
  /** Reemplaza la cabecera del conteo (estado, cierre, documento y versión). Solo abierto: `open_slot` = 1. */
  updateCount(count: InventoryCount): Promise<void>;
  /** Crea o reemplaza esas líneas y borra las de `removedItemIds` (solo con el conteo abierto y bloqueado). */
  saveCountLines(countId: number, lines: readonly CountLine[], removedItemIds: readonly number[]): Promise<void>;
}

export interface InventoryStore {
  /** Lecturas consistentes entre sí (una transacción de lectura). */
  read<T>(task: (reader: InventoryStoreReader) => Promise<T>): Promise<T>;
  /** Ejecuta `task` de forma atómica y aislada: si lanza, no queda nada escrito. */
  transaction<T>(task: (tx: InventoryStoreTx) => Promise<T>): Promise<T>;
  /**
   * Transacción de las escrituras de recetas (REQ-F-050): READ COMMITTED, con el candado `recetas`
   * como primera sentencia (la toma `task` con `lockRecipes`), para que cada lectura posterior vea lo
   * último confirmado (dos guardados A→B y B→A no pasan los dos).
   */
  recipeTransaction<T>(task: (tx: InventoryStoreTx) => Promise<T>): Promise<T>;
  /**
   * Transacción del Kardex (REQ-F-051, DT-13): READ COMMITTED con bloqueo de filas en orden (documento
   * de origen y después existencias por id ascendente). Reintenta los interbloqueos; una espera
   * agotada es InventoryBusyError (503).
   */
  kardexTransaction<T>(task: (tx: InventoryStoreTx) => Promise<T>): Promise<T>;
}
