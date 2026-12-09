import type { InventoryItem } from './item-schema.ts';

/**
 * Kardex del inventario (REQ-F-051, T3): tipos de documento y de movimiento, listas cerradas y la forma
 * de los datos que guarda el store. Los tipos, el criterio de costo y los motivos se guardan como
 * VARCHAR (DT-T3-1 y DT-15): esta lista es la única fuente, y un valor que no conoce (escrito por una
 * versión posterior) se muestra como «tipo no reconocido» sin romper la lectura.
 */

/** Todos los tipos de movimiento y de documento. `venta` lo escribe el registro de ventas (REQ-F-056); `devolucion_venta` sigue reservado. */
export const MOVEMENT_TYPES = Object.freeze([
  'saldo_inicial',
  'compra',
  'devolucion_proveedor',
  'ajuste',
  'reversion',
  'merma',
  'consumo_interno',
  'produccion',
  'conteo',
  'venta',
  'devolucion_venta',
] as const);
export type MovementType = (typeof MOVEMENT_TYPES)[number];

/** Tipos que se escriben en T3. */
export const T3_DOCUMENT_TYPES = Object.freeze(['saldo_inicial', 'compra', 'devolucion_proveedor', 'ajuste', 'reversion'] as const satisfies readonly MovementType[]);
export type T3DocumentType = (typeof T3_DOCUMENT_TYPES)[number];

/** Tipos que se escriben en T4 (REQ-F-052): lote de producción, merma y consumo interno. */
export const T4_DOCUMENT_TYPES = Object.freeze(['produccion', 'merma', 'consumo_interno'] as const satisfies readonly MovementType[]);
export type T4DocumentType = (typeof T4_DOCUMENT_TYPES)[number];
/**
 * El documento Conteo (REQ-F-052, RF-T4-4) lo genera el sistema al aplicar un conteo físico; no lo ve Cocina.
 * El documento Venta (REQ-F-056, RF-4) lo genera el registro de una venta; solo se revierte anulándola (RF-8).
 */
export type WrittenDocumentType = T3DocumentType | T4DocumentType | 'conteo' | 'venta';

/**
 * Documentos que ve Cocina (REQ-F-052, DT-T4-2): los de T4 de todos los usuarios y las reversiones de esos
 * documentos (para que «Revertido por #N» no lleve a un 403).
 */
export const KITCHEN_DOCUMENT_TYPES: readonly string[] = T4_DOCUMENT_TYPES;

/** Tipos que no se revierten (RN-T3-6 y PV-T4-3): una reversión y un conteo aplicado. */
export const NON_REVERSIBLE_TYPES: readonly string[] = Object.freeze(['reversion', 'conteo']);

export const isMovementType = (value: unknown): value is MovementType => typeof value === 'string' && (MOVEMENT_TYPES as readonly string[]).includes(value);

/** Etiqueta legible de un tipo; uno desconocido no rompe la lectura. */
export const MOVEMENT_TYPE_LABELS: Readonly<Record<MovementType, string>> = Object.freeze({
  saldo_inicial: 'Saldo inicial',
  compra: 'Compra',
  devolucion_proveedor: 'Devolución a proveedor',
  ajuste: 'Ajuste',
  reversion: 'Reversión',
  merma: 'Merma',
  consumo_interno: 'Consumo interno',
  produccion: 'Producción',
  conteo: 'Conteo',
  venta: 'Venta',
  devolucion_venta: 'Devolución de venta',
});
export const movementTypeLabel = (type: string): string => (isMovementType(type) ? MOVEMENT_TYPE_LABELS[type] : 'Movimiento (tipo no reconocido)');

/** Criterio del costo de compra (PV-6). T3 siempre guarda `con_iva` (PV-T3-11). */
export const COST_BASES = Object.freeze(['con_iva', 'sin_iva'] as const);
export type CostBasis = (typeof COST_BASES)[number];

/** Motivos del ajuste (P-5, PV-T3-1). `otro` exige nota. */
export const ADJUSTMENT_REASONS = Object.freeze(['error_captura', 'otro'] as const);
export type AdjustmentReason = (typeof ADJUSTMENT_REASONS)[number];

/** Motivos de la merma (REQ-F-052, RF-T4-2 y P-5): uno por documento; `otro` exige nota. */
export const WASTE_REASONS = Object.freeze(['caducidad', 'dano', 'preparacion', 'derrame', 'otro'] as const);
export type WasteReason = (typeof WASTE_REASONS)[number];

/** Motivos del consumo interno (REQ-F-052, RF-T4-3 y P-5): uno por documento; `otro` exige nota. */
export const INTERNAL_USE_REASONS = Object.freeze(['comida_personal', 'prueba', 'otro'] as const);
export type InternalUseReason = (typeof INTERNAL_USE_REASONS)[number];

/** Tipos de artículo que llevan existencias (RN-T3-1; P-4: también se compran Intermedios). */
export const STOCK_ITEM_TYPES = Object.freeze(['insumo', 'intermedio', 'reventa'] as const);

/** RN-T3-1: motivo por el que el artículo no admite movimientos, o null. */
export function stockItemProblem(item: InventoryItem | undefined, allowInactive: boolean): string | null {
  if (!item) return 'El artículo no existe.';
  if (item.kind === 'parent') return 'Un artículo padre no lleva existencias: elige una de sus variantes.';
  if (!(STOCK_ITEM_TYPES as readonly string[]).includes(item.type)) return 'Un Compuesto no lleva existencias: solo tiene receta y costo.';
  if (!item.inventoriable) return 'El artículo no es inventariable: no lleva existencias.';
  if (!item.active && !allowInactive) return 'El artículo está inactivo.';
  return null;
}

export const DOCUMENT_MAX_LINES = 50;
/**
 * Tope de líneas del documento Conteo (REQ-F-052, DT-T4-1): exento del máximo de 50 porque no se captura
 * línea a línea, lo genera el sistema; también es el máximo de artículos capturados en un conteo.
 */
export const COUNT_MAX_LINES = 500;

/** Artículo capturado que se inactivó antes de guardar o aplicar el conteo (REQ-F-055, R-4): dice cómo seguir. */
export const COUNT_INACTIVE_ITEM = 'El artículo se inactivó: reactívalo para contarlo o cancela el conteo.';
export const REFERENCE_MAX = 40;
export const DOCUMENT_NOTE_MAX = 400;
/** Fecha del hecho: hoy o hasta 31 días atrás (RN-T3-3, DT-8). */
export const OCCURRED_ON_WINDOW_DAYS = 31;
/** Escala de los importes capturados (PV-T3-6). */
export const AMOUNT_SCALE = 2;
/** Escala de los importes guardados (DECIMAL(19,4)). */
export const TOTAL_SCALE = 4;
export const KARDEX_PAGE_SIZE = 50;

/** Existencia de un artículo (proyección del Kardex, DT-T3-2). Cantidad con escala 3, costos con escala 4. */
export interface StockRow {
  itemId: number;
  quantity: bigint;
  avgCost: bigint | null;
  lastCost: bigint | null;
  lastSeq: number;
  updatedAt: Date;
}

/** Lote de producción (REQ-F-052, RF-T4-1): 1:1 con su documento `produccion`. Cantidades con escala 3. */
export interface ProductionRecord {
  /** Intermedio producido. */
  itemId: number;
  /** Versión de la receta usada (la vigente al registrar). */
  recipeVersionId: number;
  batches: bigint;
  /** Rendimiento × tandas, en la unidad base del Intermedio. */
  expectedQuantity: bigint;
  /** Lo que realmente salió: la cantidad que entra. */
  actualQuantity: bigint;
}

/** Cabecera de un documento del Kardex, tal como se guarda (inmutable). */
export interface KardexDocument {
  id: number;
  /** Tipo de MOVEMENT_TYPES (texto: puede venir de una versión posterior). */
  type: string;
  /** Fecha del hecho, `AAAA-MM-DD` en BUSINESS_TIMEZONE. */
  occurredOn: string;
  recordedAt: Date;
  supplierId: number | null;
  reference: string | null;
  costBasis: string | null;
  reason: string | null;
  note: string | null;
  /** Escala 4. */
  totalCost: bigint;
  reversesDocumentId: number | null;
  sourceDocumentId: number | null;
  idempotencyKey: string | null;
  requestHash: string | null;
  actorId: number | null;
  actorName: string;
  /**
   * Producción (REQ-F-052, RN-T4-2 y D-SF-5): algún ingrediente no tenía costo. La entrada del Intermedio lleva
   * solo el costo de los ingredientes conocidos, y el documento y su movimiento de entrada lo señalan.
   */
  costIncomplete: boolean;
  /** Solo en un documento `produccion`; null en el resto. */
  production: ProductionRecord | null;
  /** Leído, no guardado: id de la reversión de este documento, o null. */
  reversedById: number | null;
}

export type NewKardexDocument = Omit<KardexDocument, 'id' | 'reversedById'>;

/** Movimiento del Kardex (RN-8, RN-T3-2). */
export interface KardexMovement {
  id: number;
  documentId: number;
  line: number;
  itemId: number;
  seq: number;
  type: string;
  /** Unidad base, con signo (escala 3). */
  quantity: bigint;
  enteredQuantity: bigint;
  enteredUnit: string;
  balanceBefore: bigint;
  balanceAfter: bigint;
  unitCost: bigint | null;
  lineTotal: bigint | null;
  avgCostBefore: bigint | null;
  avgCostAfter: bigint | null;
  sourceMovementId: number | null;
  recordedAt: Date;
  actorId: number | null;
  actorName: string;
}

export type NewKardexMovement = Omit<KardexMovement, 'id' | 'documentId'>;
