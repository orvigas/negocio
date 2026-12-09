import { z } from 'zod';

import { ADMIN_API_PREFIX } from './admin.ts';
import { INVENTORY_HISTORY_ACTIONS, INVENTORY_ITEM_KINDS, INVENTORY_ITEM_TYPES, INVENTORY_UNITS, costText, itemStockSchema, packagingUnitSchema } from './inventory.ts';

/**
 * Contrato del Kardex y de los proveedores del inventario (REQ-F-051, T3) en `/api/v1/admin/inventario`:
 * proveedores, documentos (saldo inicial, compra, ajuste, devolución a proveedor y reversión), detalle
 * y lista de documentos, existencias valorizadas y Kardex del artículo. Solo administradores y
 * gerentes (403 `FORBIDDEN_ROLE` al resto); las escrituras llevan el token CSRF. Desde REQ-F-052, Cocina
 * consulta Existencias (sin costos: `stockKitchenResponseSchema`) y la lista Por reordenar, registra lotes,
 * mermas y consumo interno, y consulta esos documentos y sus reversiones, siempre con las respuestas
 * `…Kitchen…` (estrictas y con `costsVisible: false`). Revertir sigue siendo de administradores y gerentes.
 *
 * - Las reglas viven en core (`packages/core/inventory`). Un 422 `VALIDATION_FAILED` trae `fields` por
 *   campo y línea (`occurredOn`, `supplierId`, `reason`, `note`, `lines`, `lines.N.item`,
 *   `lines.N.quantity`, `lines.N.unit`, `lines.N.amount`, `lines.N.unitCost`, `lines.N.direction`…).
 * - Cantidades con 3 decimales y con signo («-2.000»), costos con 4 («21.3333»), importes con 4
 *   («1000.0000»; la pantalla los redondea a 2) y valores de existencia con 2 («1000.00»). Siempre
 *   texto, nunca `number`. Un costo que falta es `null` («Sin costo»), nunca 0.
 * - Las escrituras de documentos admiten `Idempotency-Key` persistente (DT-14): el mismo envío repetido
 *   devuelve 200 con el documento ya registrado (`replayed: true`); con otros datos, 422.
 */

export const INVENTORY_KARDEX_ERROR_CODES = Object.freeze({
  SUPPLIER_NOT_FOUND: 'SUPPLIER_NOT_FOUND',
  SUPPLIER_VERSION_CONFLICT: 'SUPPLIER_VERSION_CONFLICT',
  DOCUMENT_NOT_FOUND: 'DOCUMENT_NOT_FOUND',
  INITIAL_BALANCE_NOT_ALLOWED: 'INITIAL_BALANCE_NOT_ALLOWED',
  ALREADY_REVERSED: 'ALREADY_REVERSED',
  REVERSAL_NOT_REVERSIBLE: 'REVERSAL_NOT_REVERSIBLE',
  DOCUMENT_HAS_RETURNS: 'DOCUMENT_HAS_RETURNS',
  DOCUMENT_NOT_RETURNABLE: 'DOCUMENT_NOT_RETURNABLE',
  DOCUMENT_REVERSED: 'DOCUMENT_REVERSED',
  /** REQ-F-052 (RN-T4-1, CA-3): el Intermedio no tiene receta vigente. */
  NO_ACTIVE_RECIPE: 'NO_ACTIVE_RECIPE',
  /** REQ-F-052: la receta cambió entre la vista previa y el registro (trae `currentVersionId`). */
  RECIPE_VERSION_CHANGED: 'RECIPE_VERSION_CHANGED',
  /** REQ-F-052 (RN-T4-2, D-SF-2): ingredientes sin costo y sin la confirmación (trae `missing`, solo nombres). */
  INCOMPLETE_COST_UNCONFIRMED: 'INCOMPLETE_COST_UNCONFIRMED',
  /** REQ-F-052 (PV-T4-3): un conteo aplicado no se revierte. */
  COUNT_NOT_REVERSIBLE: 'COUNT_NOT_REVERSIBLE',
  /** REQ-F-056 (RF-8, DT-15): un documento `venta` solo se revierte anulando la venta. */
  SALE_DOCUMENT_NOT_REVERSIBLE: 'SALE_DOCUMENT_NOT_REVERSIBLE',
} as const);

/** Tipos de documento y movimiento (copia de `MOVEMENT_TYPES` de core; una prueba de `api/` lo vigila). */
export const INVENTORY_MOVEMENT_TYPES = Object.freeze([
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
export type InventoryMovementType = (typeof INVENTORY_MOVEMENT_TYPES)[number];

/** Filtro `estado` de Existencias (query). `critico` y `por_reordenar`: REQ-F-052 (RF-T4-6). */
export const INVENTORY_STOCK_STATUSES = Object.freeze(['todos', 'negativos', 'sin_costo', 'critico', 'por_reordenar'] as const);
/** Estado de reposición (REQ-F-052, RN-T4-6), calculado al consultar. */
export const INVENTORY_REORDER_STATUSES = Object.freeze(['critico', 'por_reordenar'] as const);
export type InventoryReorderStatus = (typeof INVENTORY_REORDER_STATUSES)[number];
export type InventoryStockStatus = (typeof INVENTORY_STOCK_STATUSES)[number];
/** Tipos que llevan existencias (filtro `tipo` de Existencias; RN-T3-1). */
export const INVENTORY_STOCK_ITEM_TYPES = Object.freeze(['insumo', 'intermedio', 'reventa'] as const);
export const INVENTORY_ADJUSTMENT_REASONS = Object.freeze(['error_captura', 'otro'] as const);
export const INVENTORY_ADJUSTMENT_DIRECTIONS = Object.freeze(['entrada', 'salida'] as const);
/** Motivos de la merma y del consumo interno (copia de core; REQ-F-052, P-5). `otro` exige nota. */
export const INVENTORY_WASTE_REASONS = Object.freeze(['caducidad', 'dano', 'preparacion', 'derrame', 'otro'] as const);
export const INVENTORY_INTERNAL_USE_REASONS = Object.freeze(['comida_personal', 'prueba', 'otro'] as const);

const INVENTORY_PREFIX = `${ADMIN_API_PREFIX}/inventario`;

/** Rutas del Kardex y de los proveedores (relativas al origen de la API). */
export const inventoryKardexPaths = Object.freeze({
  suppliers: `${INVENTORY_PREFIX}/proveedores`,
  supplier: (id: number) => `${INVENTORY_PREFIX}/proveedores/${id}`,
  supplierStatus: (id: number, action: 'desactivar' | 'reactivar') => `${INVENTORY_PREFIX}/proveedores/${id}/${action}`,
  options: `${INVENTORY_PREFIX}/kardex/opciones`,
  documents: `${INVENTORY_PREFIX}/documentos`,
  document: (id: number) => `${INVENTORY_PREFIX}/documentos/${id}`,
  initialBalances: `${INVENTORY_PREFIX}/documentos/saldo-inicial`,
  purchases: `${INVENTORY_PREFIX}/documentos/compras`,
  adjustments: `${INVENTORY_PREFIX}/documentos/ajustes`,
  /** REQ-F-052: lote (vista previa y registro), merma y consumo interno. */
  productionPreview: `${INVENTORY_PREFIX}/documentos/produccion/vista-previa`,
  productions: `${INVENTORY_PREFIX}/documentos/produccion`,
  wastes: `${INVENTORY_PREFIX}/documentos/mermas`,
  internalUses: `${INVENTORY_PREFIX}/documentos/consumo-interno`,
  returns: (purchaseId: number) => `${INVENTORY_PREFIX}/documentos/${purchaseId}/devoluciones`,
  reversal: (id: number) => `${INVENTORY_PREFIX}/documentos/${id}/reversion`,
  stock: `${INVENTORY_PREFIX}/existencias`,
  reorder: `${INVENTORY_PREFIX}/reorden`,
  reorderSummary: `${INVENTORY_PREFIX}/reorden/resumen`,
  itemKardex: (itemId: number) => `${INVENTORY_PREFIX}/articulos/${itemId}/kardex`,
});

const id = z.number().int().positive();
const isoDate = z.string().min(1);
const businessDay = z.string().regex(/^\d{4}-\d{2}-\d{2}$/);
const quantityText = z.string().regex(/^-?\d+\.\d{3}$/);
const totalText = z.string().regex(/^\d+\.\d{4}$/);
const valueText = z.string().regex(/^-?\d+\.\d{2}$/);
const page = z.object({ number: id, size: id, total: z.number().int().nonnegative() });

// --- Proveedores (RF-1) ------------------------------------------------------------------------------

export const supplierSchema = z.object({
  id,
  name: z.string(),
  contact: z.string().nullable(),
  active: z.boolean(),
  version: id,
  updatedAt: isoDate,
  updatedBy: z.string().nullable(),
});
export type Supplier = z.infer<typeof supplierSchema>;

export const supplierListResponseSchema = z.object({ suppliers: z.array(supplierSchema), page });
export type SupplierListResponse = z.infer<typeof supplierListResponseSchema>;

export const supplierDetailResponseSchema = z.object({
  supplier: supplierSchema,
  history: z.array(z.object({ id, at: isoDate, action: z.enum(INVENTORY_HISTORY_ACTIONS), author: z.string(), changes: z.array(z.object({ field: z.string(), before: z.unknown(), after: z.unknown() })) })),
});
export type SupplierDetailResponse = z.infer<typeof supplierDetailResponseSchema>;

export const supplierResponseSchema = z.object({ supplier: supplierSchema });
export type SupplierResponse = z.infer<typeof supplierResponseSchema>;

export interface SupplierCreateRequest {
  name: string;
  contact?: string | null;
}
export interface SupplierUpdateRequest extends SupplierCreateRequest {
  version: number;
  overwrite?: boolean;
}
export interface SupplierStatusRequest {
  version: number;
}
/** Query de la lista de proveedores (`estado`: active | inactive | all, `q`, `pagina`). */
export interface SupplierListFilter {
  status?: string;
  q?: string;
  page?: string;
}

// --- Documentos y movimientos (RF-2 a RF-6, RF-8, RF-9) ----------------------------------------------

const authorSchema = z.string();

export const kardexDocumentSchema = z.object({
  id,
  /** Texto: un tipo de una versión posterior se muestra como «tipo no reconocido». */
  type: z.string(),
  typeLabel: z.string(),
  occurredOn: businessDay,
  recordedAt: isoDate,
  supplier: z.object({ id, name: z.string() }).nullable(),
  reference: z.string().nullable(),
  costBasis: z.string().nullable(),
  reason: z.string().nullable(),
  note: z.string().nullable(),
  totalCost: totalText,
  reversesDocumentId: id.nullable(),
  reversedById: id.nullable(),
  sourceDocumentId: id.nullable(),
  author: authorSchema,
  /** Producción (REQ-F-052, RN-T4-2): algún ingrediente no tenía costo. */
  costIncomplete: z.boolean(),
});
export type KardexDocument = z.infer<typeof kardexDocumentSchema>;

export const kardexMovementSchema = z.object({
  id,
  documentId: id,
  line: id,
  itemId: id,
  seq: id,
  type: z.string(),
  typeLabel: z.string(),
  quantity: quantityText,
  enteredQuantity: quantityText,
  enteredUnit: z.string(),
  balanceBefore: quantityText,
  balanceAfter: quantityText,
  unitCost: costText.nullable(),
  lineTotal: totalText.nullable(),
  avgCostBefore: costText.nullable(),
  avgCostAfter: costText.nullable(),
  sourceMovementId: id.nullable(),
  recordedAt: isoDate,
  author: authorSchema,
});
export type KardexMovement = z.infer<typeof kardexMovementSchema>;

export const kardexDocumentLineSchema = kardexMovementSchema.extend({
  itemName: z.string(),
  baseUnit: z.enum(INVENTORY_UNITS).nullable(),
  /** Compras no revertidas: lo que queda por devolver de la línea; null en el resto. */
  returnable: quantityText.nullable(),
});
export type KardexDocumentLine = z.infer<typeof kardexDocumentLineSchema>;

/** Lote de un documento Producción (REQ-F-052, RF-T4-1): sin costos (lo ve también Cocina). */
export const productionDetailSchema = z.strictObject({
  item: z.strictObject({ id, name: z.string(), baseUnit: z.enum(INVENTORY_UNITS).nullable() }),
  recipeVersionId: id,
  /** null si la versión ya no se encuentra. */
  recipeVersionNumber: id.nullable(),
  batches: quantityText,
  expectedQuantity: quantityText,
  actualQuantity: quantityText,
});
export type ProductionDetail = z.infer<typeof productionDetailSchema>;

export const kardexDocumentDetailResponseSchema = z.object({
  document: kardexDocumentSchema,
  lines: z.array(kardexDocumentLineSchema),
  returns: z.array(kardexDocumentSchema),
  /** Solo en un documento Producción (REQ-F-052). */
  production: productionDetailSchema.nullable(),
  /** Solo en un documento Conteo (REQ-F-052): el conteo que lo generó, con los motivos de cada diferencia. */
  countId: id.nullable().optional(),
});
export type KardexDocumentDetailResponse = z.infer<typeof kardexDocumentDetailResponseSchema>;

export const kardexDocumentListResponseSchema = z.object({ documents: z.array(kardexDocumentSchema), page });
export type KardexDocumentListResponse = z.infer<typeof kardexDocumentListResponseSchema>;

export const kardexDocumentWriteResponseSchema = z.object({ document: kardexDocumentSchema, replayed: z.boolean() });
export type KardexDocumentWriteResponse = z.infer<typeof kardexDocumentWriteResponseSchema>;

/**
 * Documentos para Cocina (REQ-F-052, RN-T4-8, DT-T4-2 y CA-19): sin total, costos unitarios, importes ni CPP.
 * Estrictos: si la API dejara pasar un campo de costo, la respuesta no valida (500 en lugar de entregarlo).
 */
export const kardexDocumentKitchenSchema = kardexDocumentSchema.omit({ totalCost: true }).strict();
export type KardexDocumentKitchen = z.infer<typeof kardexDocumentKitchenSchema>;
export const kardexDocumentLineKitchenSchema = kardexDocumentLineSchema.omit({ unitCost: true, lineTotal: true, avgCostBefore: true, avgCostAfter: true, returnable: true }).strict();
export const kardexDocumentListKitchenResponseSchema = z.strictObject({ costsVisible: z.literal(false), documents: z.array(kardexDocumentKitchenSchema), page });
export type KardexDocumentListKitchenResponse = z.infer<typeof kardexDocumentListKitchenResponseSchema>;
export const kardexDocumentDetailKitchenResponseSchema = z.strictObject({
  costsVisible: z.literal(false),
  document: kardexDocumentKitchenSchema,
  lines: z.array(kardexDocumentLineKitchenSchema),
  production: productionDetailSchema.nullable(),
});
export type KardexDocumentDetailKitchenResponse = z.infer<typeof kardexDocumentDetailKitchenResponseSchema>;
export const kardexDocumentWriteKitchenResponseSchema = z.strictObject({ costsVisible: z.literal(false), document: kardexDocumentKitchenSchema, replayed: z.boolean() });
export type KardexDocumentWriteKitchenResponse = z.infer<typeof kardexDocumentWriteKitchenResponseSchema>;
/** Respuesta de una escritura de documento: con costos o, para Cocina, sin ellos. */
export type KardexDocumentWriteAnyResponse = KardexDocumentWriteResponse | KardexDocumentWriteKitchenResponse;

export const kardexReversalPreviewResponseSchema = z.object({
  lines: z.array(z.object({ itemId: id, itemName: z.string(), quantity: quantityText, unitCost: costText.nullable(), balanceAfter: quantityText, negative: z.boolean() })),
});
export type KardexReversalPreviewResponse = z.infer<typeof kardexReversalPreviewResponseSchema>;

export interface InitialBalanceRequest {
  occurredOn: string;
  note?: string | null;
  lines: { itemId: number; quantity: string; unit: string; unitCost: string }[];
}
export interface PurchaseRequest {
  occurredOn: string;
  supplierId?: number | null;
  reference?: string | null;
  note?: string | null;
  lines: { itemId: number; quantity: string; unit: string; amount: string }[];
}
export interface AdjustmentRequest {
  occurredOn: string;
  reason: string;
  note?: string | null;
  lines: { itemId: number; direction: string; quantity: string; unit: string; unitCost?: string | null }[];
}
export interface SupplierReturnRequest {
  occurredOn: string;
  note?: string | null;
  lines: { sourceMovementId: number; quantity: string }[];
}
export interface ReversalRequest {
  reason: string;
}
/** Merma y consumo interno (REQ-F-052, RF-T4-2 y RF-T4-3): un motivo por documento. */
export interface OutflowRequest {
  occurredOn: string;
  reason: string;
  note?: string | null;
  lines: { itemId: number; quantity: string; unit: string }[];
}
/** Vista previa del lote (REQ-F-052, D-SF-1): siempre con la receta vigente. */
export interface ProductionPreviewRequest {
  itemId: number;
  batches: string;
  actualQuantity: string;
  occurredOn: string;
  note?: string | null;
}
/** Registro del lote: la versión revisada en la vista previa y, si hay ingredientes sin costo, la confirmación. */
export interface ProductionRequest extends ProductionPreviewRequest {
  recipeVersionId: number;
  confirmIncompleteCost?: boolean;
}

// --- Lote de producción: vista previa (REQ-F-052, RF-T4-1 y D-SF-1) -------------------------------------

const productionPreviewLineSchema = z.object({
  itemId: id,
  name: z.string(),
  baseUnit: z.enum(INVENTORY_UNITS).nullable(),
  active: z.boolean(),
  /** Consumo en la unidad base del ingrediente. */
  quantity: quantityText,
  /** false: no inventariable (no se descuenta; aporta su costo de referencia). */
  inventoriable: z.boolean(),
  unitCost: costText.nullable(),
  value: totalText.nullable(),
  /** Existencia después del lote; null en un no inventariable. */
  balanceAfter: quantityText.nullable(),
  negative: z.boolean(),
});

export const productionPreviewResponseSchema = z.object({
  item: z.object({ id, name: z.string(), baseUnit: z.enum(INVENTORY_UNITS).nullable() }),
  recipeVersion: z.object({ id, number: id, yieldQuantity: quantityText }),
  batches: quantityText,
  expectedQuantity: quantityText,
  actualQuantity: quantityText,
  lines: z.array(productionPreviewLineSchema),
  /** Costo y valor de la entrada del Intermedio. */
  entry: z.object({ unitCost: costText, value: totalText }),
  /** Ingredientes sin costo (nombres): el lote quedaría «Costo incompleto». */
  missing: z.array(z.string()),
  costIncomplete: z.boolean(),
});
export type ProductionPreviewResponse = z.infer<typeof productionPreviewResponseSchema>;

/** Vista previa para Cocina: los mismos avisos (con los nombres sin costo), sin costos ni importes (CA-19). */
export const productionPreviewKitchenResponseSchema = productionPreviewResponseSchema
  .omit({ entry: true, lines: true })
  .extend({ costsVisible: z.literal(false), lines: z.array(productionPreviewLineSchema.omit({ unitCost: true, value: true }).strict()) })
  .strict();
export type ProductionPreviewKitchenResponse = z.infer<typeof productionPreviewKitchenResponseSchema>;
/** Query de la lista de documentos (`tipo`, `proveedor`, `pagina`). */
export interface KardexDocumentFilter {
  type?: string;
  supplierId?: string;
  page?: string;
}

// --- Existencias, Kardex del artículo y opciones (RF-7, RF-8) ----------------------------------------

const stockItemSchema = z.object({ id, name: z.string(), kind: z.enum(INVENTORY_ITEM_KINDS), type: z.enum(INVENTORY_ITEM_TYPES), baseUnit: z.enum(INVENTORY_UNITS).nullable(), active: z.boolean() });

const thresholdText = z.string().regex(/^\d+\.\d{3}$/);
const reorderStatusSchema = z.enum(INVENTORY_REORDER_STATUSES).nullable();

const stockEntrySchema = z.object({
  item: stockItemSchema,
  categoryName: z.string(),
  quantity: quantityText,
  avgCost: costText.nullable(),
  lastCost: costText.nullable(),
  /** existencia × CPP con 2 decimales; null sin costo. */
  value: valueText.nullable(),
  negative: z.boolean(),
  noCost: z.boolean(),
  /** Estado de reposición (REQ-F-052); null: ninguno. */
  reorderStatus: reorderStatusSchema,
  /** Umbrales del artículo (REQ-F-052); null: sin umbral. */
  minQuantity: thresholdText.nullable(),
  reorderPoint: thresholdText.nullable(),
});

export const stockResponseSchema = z.object({
  entries: z.array(stockEntrySchema),
  totals: z.object({ positiveValue: valueText, negativeValue: valueText, noCostCount: z.number().int().nonnegative() }),
  page,
});
export type StockResponse = z.infer<typeof stockResponseSchema>;
export type StockEntry = z.infer<typeof stockEntrySchema>;

/**
 * Existencias para Cocina (REQ-F-052, RN-T4-8 y CA-19): sin costo, CPP, valor ni totales. Estricto: si la
 * API dejara pasar un campo de costo, la respuesta no valida (la API responde 500 en lugar de entregarlo).
 */
export const stockKitchenResponseSchema = z.strictObject({
  costsVisible: z.literal(false),
  entries: z.array(stockEntrySchema.omit({ avgCost: true, lastCost: true, value: true, noCost: true }).strict()),
  page,
});
export type StockKitchenResponse = z.infer<typeof stockKitchenResponseSchema>;
export type StockKitchenEntry = StockKitchenResponse['entries'][number];

/** Lista Por reordenar (REQ-F-052, RF-T4-6): Críticos primero, cada grupo por déficit. Sin costos (también Cocina). */
export const reorderResponseSchema = z.strictObject({
  entries: z.array(
    z.strictObject({
      item: stockItemSchema,
      categoryName: z.string(),
      quantity: quantityText,
      status: z.enum(INVENTORY_REORDER_STATUSES),
      minQuantity: thresholdText.nullable(),
      reorderPoint: thresholdText.nullable(),
      /** Lo que falta para llegar al punto de reorden (o al mínimo), en la unidad base. */
      deficit: quantityText,
    }),
  ),
  page,
});
export type ReorderResponse = z.infer<typeof reorderResponseSchema>;

/** Aviso de la cabecera del inventario (REQ-F-052, RF-T4-6). */
export const reorderSummaryResponseSchema = z.strictObject({ critical: z.number().int().nonnegative(), reorder: z.number().int().nonnegative() });
export type ReorderSummaryResponse = z.infer<typeof reorderSummaryResponseSchema>;

/** Query de Existencias (`q`, `categoria`, `tipo`, `estado`, `pagina`). */
export interface StockFilter {
  q?: string;
  categoryId?: string;
  type?: string;
  status?: string;
  page?: string;
}

/** Movimiento del Kardex del artículo, con la fecha del hecho de su documento (RF-8). */
export const itemKardexMovementSchema = kardexMovementSchema.extend({
  occurredOn: businessDay,
  /** Entrada de un lote marcado «Costo incompleto» (REQ-F-052, D-SF-5). */
  costIncomplete: z.boolean(),
});
export type ItemKardexMovement = z.infer<typeof itemKardexMovementSchema>;

export const itemKardexResponseSchema = z.object({ item: stockItemSchema, stock: itemStockSchema.nullable(), movements: z.array(itemKardexMovementSchema), page });
export type ItemKardexResponse = z.infer<typeof itemKardexResponseSchema>;

export const kardexOptionsResponseSchema = z.object({
  items: z.array(stockItemSchema.extend({ units: z.array(packagingUnitSchema), referenceCost: costText.nullable(), avgCost: costText.nullable(), initialBalanceAllowed: z.boolean() })),
  suppliers: z.array(z.object({ id, name: z.string() })),
  /** «Hoy» en BUSINESS_TIMEZONE (`AAAA-MM-DD`): fecha del hecho por defecto y límite de los formularios (RN-T3-3). */
  today: businessDay,
});
export type KardexOptionsResponse = z.infer<typeof kardexOptionsResponseSchema>;

/** Opciones de los formularios para Cocina (REQ-F-052): sin costos ni proveedores (CA-19). */
export const kardexOptionsKitchenResponseSchema = z.strictObject({
  costsVisible: z.literal(false),
  items: z.array(stockItemSchema.extend({ units: z.array(packagingUnitSchema) }).strict()),
  today: businessDay,
});
export type KardexOptionsKitchenResponse = z.infer<typeof kardexOptionsKitchenResponseSchema>;
