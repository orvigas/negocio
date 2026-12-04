import type { Context } from 'koa';

import { IDEMPOTENCY_HEADER, INVENTORY_UNITS, type AdminUser, type ItemStock, type InventoryHistoryEntry, type InventoryItem, type InventoryItemKind, type InventoryItemType, type InventoryUnit } from '@restaurante/contracts';

import { createCountDouble, handleCounts, isCountPath, type CountDouble } from './api-double-counts.ts';
import { createKardexDouble, handleKardex, isKardexPath, type KardexDouble } from './api-double-kardex.ts';
import { createRecipeState, handleRecipes, recipesUsing, type RecipeState } from './api-double-recipes.ts';
import { createReportDouble, handleReports, isReportPath, type ReportDouble } from './api-double-reports.ts';

/**
 * Doble de `/api/v1/admin/inventario` (REQ-F-049, T1) para las pruebas de las pantallas. Mismo orden
 * que la API real: sesión y CSRF (en `api-double.ts`) -> rol administrador o gerente (403
 * `FORBIDDEN_ROLE`) -> datos. Reglas mínimas para la interfaz (las reales están en core y se prueban
 * en api/tests): 422 por campo (nombre vacío o repetido entre los activos, factor no válido, filtro
 * desconocido), 409 de versión con `current`, padre con variantes activas, categoría en uso y nombre
 * ocupado al reactivar, alta idempotente y la conversión por empaque o por factor fijo. Recetas
 * (REQ-F-050): `api-double-recipes.ts`; la baja de un artículo usado en recetas vigentes pide `recipes: 'keep'`.
 */

interface Category {
  id: number;
  name: string;
  active: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface InventoryDouble {
  items: InventoryItem[];
  categories: Category[];
  history: Map<number, InventoryHistoryEntry[]>;
  recipes: RecipeState;
  /** Kardex, existencias y proveedores (REQ-F-051). */
  kardex: KardexDouble;
  /** Conteos físicos (REQ-F-052). */
  counts: CountDouble;
  /** Reportes (REQ-F-053). */
  reports: ReportDouble;
  /** Cambia un artículo "desde otra sesión" (para el 409). */
  touch(id: number, by: string): void;
}

const AT = '2026-11-19T10:00:00-06:00';
const LATER = '2026-11-19T12:30:00-06:00';
const FIXED: Readonly<Record<string, { magnitude: string; factor: number }>> = Object.freeze({
  kg: { magnitude: 'masa', factor: 1000 },
  g: { magnitude: 'masa', factor: 1 },
  L: { magnitude: 'volumen', factor: 1000 },
  ml: { magnitude: 'volumen', factor: 1 },
  pza: { magnitude: 'pieza', factor: 1 },
  hr: { magnitude: 'tiempo', factor: 1 },
});
const PAGE_SIZE = 50;
const FORBIDDEN_MESSAGE = 'No tienes permiso para gestionar el inventario.';

export function createInventoryDouble(): InventoryDouble {
  const double: InventoryDouble = {
    items: [],
    categories: [],
    history: new Map(),
    recipes: createRecipeState(),
    kardex: createKardexDouble(),
    counts: createCountDouble(),
    reports: createReportDouble(),
    touch(id, by) {
      const found = double.items.find((item) => item.id === id);
      if (found) Object.assign(found, { version: found.version + 1, updatedAt: LATER, updatedBy: by });
    },
  };
  return double;
}

let sequence = 5000;
const idempotency = new Map<string, number>();

const decimal = (value: number): string => value.toFixed(3);
const isDecimal = (value: unknown): value is string => typeof value === 'string' && /^\d{1,10}(\.\d{1,3})?$/.test(value.trim());
const isCost = (value: unknown): value is string => typeof value === 'string' && /^\d{1,11}(\.\d{1,4})?$/.test(value.trim());

function fail(ctx: Context, status: number, code: string, message: string, more: Record<string, unknown> = {}): void {
  ctx.status = status;
  ctx.body = { error: { code, message, ...more } };
}
const invalid = (ctx: Context, fields: Record<string, string>) => fail(ctx, 422, 'VALIDATION_FAILED', 'Los datos no son válidos: no se guardó nada.', { fields });

/** Rutas que Cocina puede consultar (REQ-F-052, DT-T4-2). */
const KITCHEN_PATHS: readonly RegExp[] = [
  /^\/existencias$/,
  /^\/reorden(\/resumen)?$/,
  /^\/recetas$/,
  /^\/recetas\/versiones\/\d+$/,
  /^\/articulos\/\d+\/recetas$/,
  /^\/kardex\/opciones$/,
  /^\/documentos$/,
  /^\/documentos\/\d+$/,
];
/** Escrituras de Cocina (REQ-F-052, permiso `operate`): lote, merma y consumo interno. */
const KITCHEN_WRITES = /^\/documentos\/(produccion|produccion\/vista-previa|mermas|consumo-interno)$/;

/** Copia sin los campos de costo (Cocina, REQ-F-052). */
const omit = (record: object, keys: readonly string[]): Record<string, unknown> => Object.fromEntries(Object.entries(record).filter(([key]) => !keys.includes(key)));

/** Lista o receta sin costos (`costsVisible: false`), como la API para Cocina. */
function kitchenRecipe(body: Record<string, unknown>): Record<string, unknown> {
  if (Array.isArray(body.recipes)) {
    return { costsVisible: false, ...body, recipes: (body.recipes as object[]).map((entry) => omit(entry, ['unitCost', 'missingCount'])) };
  }
  if ('current' in body) {
    const current = body.current as { version: { lines: Record<string, unknown>[] } & Record<string, unknown>; inactiveIngredientIds: number[] } | null;
    return {
      costsVisible: false,
      ...body,
      current: current
        ? { version: { ...current.version, lines: current.version.lines.map((line) => omit(line, ['unitCost', 'cost', 'source'])) }, inactiveIngredientIds: current.inactiveIngredientIds }
        : null,
    };
  }
  return body;
}

export function handleInventory(ctx: Context, double: InventoryDouble, user: AdminUser, path: string, record: Record<string, unknown>): void {
  // REQ-F-052: Cocina solo consulta existencias, Por reordenar y recetas, sin costos (como la API).
  if (user.role === 'cocina') {
    const allowed = ctx.method === 'GET' ? KITCHEN_PATHS.some((pattern) => pattern.test(path)) : ctx.method === 'POST' && KITCHEN_WRITES.test(path);
    if (!allowed) return fail(ctx, 403, 'FORBIDDEN_ROLE', FORBIDDEN_MESSAGE);
    if (isKardexPath(path)) return handleKardex(ctx, double.kardex, double.items, user, path, record);
    handleRecipes(ctx, double, user, path, record);
    if (ctx.status === 200 && ctx.body && typeof ctx.body === 'object') ctx.body = kitchenRecipe(ctx.body as Record<string, unknown>);
    return;
  }
  if (user.role !== 'admin' && user.role !== 'gerente') return fail(ctx, 403, 'FORBIDDEN_ROLE', FORBIDDEN_MESSAGE);
  if (isKardexPath(path)) return handleKardex(ctx, double.kardex, double.items, user, path, record);
  if (isCountPath(path)) return handleCounts(ctx, double.counts, double.items, user, path, record);
  if (isReportPath(path)) return handleReports(ctx, double.reports, path);
  if (path.startsWith('/recetas') || /^\/articulos\/\d+\/(recetas|usado-en)(\/|$)/.test(path)) return handleRecipes(ctx, double, user, path, record);
  const author = user.name;
  const categoryOf = (id: number) => double.categories.find((category) => category.id === id);
  const activeCount = (categoryId: number) => double.items.filter((item) => item.active && item.categoryId === categoryId).length;
  const record_ = (id: number, action: InventoryHistoryEntry['action'], changes: InventoryHistoryEntry['changes'] = []) =>
    double.history.set(id, [{ id: ++sequence, at: AT, action, author, changes }, ...(double.history.get(id) ?? [])]);
  const nameTaken = (name: string, except: number | null) => double.items.some((item) => item.active && item.id !== except && item.name.toLowerCase() === name.trim().toLowerCase());

  /** Campos comunes del alta y la edición; null si ya respondió 422. */
  function fieldsOf(kind: InventoryItemKind, except: number | null, type: InventoryItemType, current: InventoryItem | null) {
    const errors: Record<string, string> = {};
    const name = typeof record.name === 'string' ? record.name.trim() : '';
    if (name === '') errors.name = 'Escribe el nombre.';
    else if (nameTaken(name, except)) errors.name = 'Ya hay un artículo activo con ese nombre.';
    const units: { name: string; factor: string }[] = [];
    let baseUnit: InventoryUnit | null = null;
    if (kind !== 'parent') {
      // DEF-004: las unidades del contrato (también `hr`).
      if (typeof record.baseUnit === 'string' && (INVENTORY_UNITS as readonly string[]).includes(record.baseUnit)) baseUnit = record.baseUnit as InventoryUnit;
      else errors.baseUnit = `Elige la unidad base (${INVENTORY_UNITS.join(', ')}).`;
      for (const [index, unit] of ((record.units ?? []) as { name?: unknown; factor?: unknown }[]).entries()) {
        if (typeof unit.name !== 'string' || unit.name.trim() === '') errors[`units.${index}.name`] = 'Escribe el nombre del empaque.';
        if (!isDecimal(unit.factor) || Number(unit.factor) <= 0) errors[`units.${index}.factor`] = 'El factor debe ser un número mayor que 0, con punto decimal.';
        else units.push({ name: String(unit.name).trim(), factor: decimal(Number(unit.factor)) });
      }
    }
    // REQ-F-050 (PT-7): costo de referencia en Insumo, Intermedio y Reventa; no inventariable, solo un Insumo.
    let referenceCost = current?.referenceCost ?? null;
    if (record.referenceCost !== undefined) {
      if (record.referenceCost === null || record.referenceCost === '') referenceCost = null;
      else if (!isCost(record.referenceCost)) errors.referenceCost = 'Escribe un costo mayor o igual que 0, con punto decimal y hasta 4 decimales.';
      else if (kind === 'parent' || type === 'compuesto') errors.referenceCost = 'Un Compuesto o un artículo con variantes no lleva costo de referencia.';
      else referenceCost = Number(record.referenceCost).toFixed(4);
    }
    let inventoriable = current?.inventoriable ?? true;
    if (record.inventoriable !== undefined) {
      if (typeof record.inventoriable !== 'boolean') errors.inventoriable = 'Valor no válido.';
      else if (!record.inventoriable && (kind === 'parent' || type !== 'insumo')) errors.inventoriable = 'Solo un Insumo puede ser no inventariable.';
      else inventoriable = record.inventoriable;
    }
    if (Object.keys(errors).length > 0) {
      invalid(ctx, errors);
      return null;
    }
    const sku = kind === 'parent' || typeof record.sku !== 'string' || record.sku.trim() === '' ? null : record.sku.trim();
    const description = typeof record.description === 'string' && record.description.trim() !== '' ? record.description.trim() : null;
    // REQ-F-052: umbrales (vacío o null = sin umbral); las reglas están en core.
    let minQuantity = current?.minQuantity ?? null;
    let reorderPoint = current?.reorderPoint ?? null;
    const threshold = (value: unknown, field: string): string | null => {
      if (value === null || value === '') return null;
      if (!isDecimal(value)) {
        errors[field] = 'Escribe una cantidad mayor o igual que 0, con punto decimal y hasta 3 decimales.';
        return null;
      }
      return decimal(Number(value));
    };
    if (record.minQuantity !== undefined) minQuantity = threshold(record.minQuantity, 'minQuantity');
    if (record.reorderPoint !== undefined) reorderPoint = threshold(record.reorderPoint, 'reorderPoint');
    if (minQuantity !== null && reorderPoint !== null && Number(reorderPoint) < Number(minQuantity)) errors.reorderPoint = 'El punto de reorden debe ser mayor o igual que el mínimo.';
    // REQ-F-053 (DT-T5-9): «Insumo clave», nunca en un padre ni en un Compuesto.
    let keyInput = current?.keyInput ?? false;
    if (record.keyInput !== undefined) {
      if (typeof record.keyInput !== 'boolean') errors.keyInput = 'Indica si es insumo clave (sí o no).';
      else if (record.keyInput && (kind === 'parent' || type === 'compuesto')) errors.keyInput = kind === 'parent' ? 'Un artículo padre no lleva la marca: va en cada variante.' : 'Un Compuesto no puede ser insumo clave.';
      else keyInput = record.keyInput;
    }
    if (Object.keys(errors).length > 0) {
      invalid(ctx, errors);
      return null;
    }
    return { name, baseUnit, units, sku, description, referenceCost, inventoriable, minQuantity, reorderPoint, keyInput };
  }

  function detail(item: InventoryItem) {
    const category = categoryOf(item.categoryId) as Category;
    const parent = item.parentId === null ? null : double.items.find((candidate) => candidate.id === item.parentId);
    const base = item.baseUnit === null ? null : FIXED[item.baseUnit];
    const equivalences = base
      ? [
          ...Object.entries(FIXED)
            .filter(([, unit]) => unit.magnitude === base.magnitude)
            .map(([unit, info]) => ({ unit, quantity: decimal(info.factor / base.factor) })),
          ...item.units.map((unit) => ({ unit: unit.name, quantity: unit.factor })),
        ]
      : [];
    return {
      ...item,
      category: { id: category.id, name: category.name, active: category.active },
      parent: parent ? { id: parent.id, name: parent.name, active: parent.active } : null,
      variants: double.items.filter((candidate) => candidate.parentId === item.id).map(({ id, name, sku, baseUnit, active }) => ({ id, name, sku, baseUnit, active })),
      locked: false,
      // REQ-F-051 (RF-10): la existencia que la prueba haya puesto en el artículo; si no, sin existencias.
      stock: (item as InventoryItem & { stock?: ItemStock | null }).stock ?? null,
      equivalences,
    };
  }

  const categoryMatch = /^\/categorias(?:\/(\d+))?(?:\/(desactivar|reactivar))?$/.exec(path);
  if (categoryMatch) {
    const [, rawId, action] = categoryMatch;
    if (rawId === undefined) {
      if (ctx.method === 'GET') {
        ctx.body = { categories: double.categories.map((category) => ({ ...category, activeItemCount: activeCount(category.id) })) };
        return undefined;
      }
      const name = typeof record.name === 'string' ? record.name.trim() : '';
      if (name === '') return invalid(ctx, { name: 'Escribe el nombre.' });
      const key = ctx.get(IDEMPOTENCY_HEADER);
      const replay = key ? double.categories.find((category) => category.id === idempotency.get(`c:${key}`)) : undefined;
      const created = replay ?? { id: ++sequence, name, active: true, createdAt: AT, updatedAt: AT };
      if (!replay) {
        double.categories.push(created);
        if (key) idempotency.set(`c:${key}`, created.id);
      }
      ctx.status = 201;
      ctx.body = { category: created };
      return undefined;
    }
    const category = categoryOf(Number(rawId));
    if (!category) return fail(ctx, 404, 'CATEGORY_NOT_FOUND', 'Categoría no encontrada.');
    if (action === 'desactivar') {
      const count = activeCount(category.id);
      if (count > 0) return fail(ctx, 409, 'CATEGORY_IN_USE', `No se puede inactivar: la usan ${count} artículos activos.`);
      category.active = false;
    } else if (action === 'reactivar') {
      category.active = true;
    } else {
      const name = typeof record.name === 'string' ? record.name.trim() : '';
      if (name === '') return invalid(ctx, { name: 'Escribe el nombre.' });
      category.name = name;
    }
    ctx.body = { category };
    return undefined;
  }

  const itemMatch = /^\/articulos(?:\/(\d+))?(?:\/(desactivar|reactivar|conversion))?$/.exec(path);
  if (!itemMatch) return fail(ctx, 404, 'NOT_FOUND', 'Recurso no encontrado.');
  const [, rawId, action] = itemMatch;

  if (rawId === undefined) {
    if (ctx.method === 'GET') {
      const status = String(ctx.query.estado ?? 'active');
      if (!['active', 'inactive', 'all'].includes(status)) return invalid(ctx, { estado: 'Estado desconocido: usa active, inactive o all.' });
      const q = String(ctx.query.q ?? '').toLowerCase();
      const page = Number(ctx.query.pagina ?? 1);
      const found = double.items
        .filter((item) => (status === 'all' ? true : item.active === (status === 'active')))
        .filter((item) => !ctx.query.tipo || item.type === ctx.query.tipo)
        .filter((item) => !ctx.query.categoria || item.categoryId === Number(ctx.query.categoria))
        .filter((item) => ctx.query.clave !== 'si' || item.keyInput)
        .filter((item) => q === '' || item.name.toLowerCase().includes(q) || (item.sku ?? '').toLowerCase().includes(q))
        .sort((a, b) => a.name.localeCompare(b.name, 'es'));
      ctx.body = {
        items: found.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE).map((item) => ({
          ...item,
          categoryName: categoryOf(item.categoryId)?.name ?? '',
          variantCount: double.items.filter((candidate) => candidate.parentId === item.id).length,
        })),
        page: { number: page, size: PAGE_SIZE, total: found.length },
      };
      return undefined;
    }
    // Alta.
    const key = ctx.get(IDEMPOTENCY_HEADER);
    const replay = key ? double.items.find((item) => item.id === idempotency.get(`i:${key}`)) : undefined;
    if (replay) {
      ctx.status = 201;
      ctx.body = { item: replay };
      return undefined;
    }
    const kind = (typeof record.kind === 'string' ? record.kind : 'simple') as InventoryItemKind;
    let type = record.type as InventoryItemType;
    let categoryId = Number(record.categoryId);
    let parentId: number | null = null;
    if (kind === 'variant') {
      const parent = double.items.find((item) => item.id === Number(record.parentId) && item.kind === 'parent');
      if (!parent) return invalid(ctx, { parentId: 'El artículo padre no existe.' });
      if (!parent.active) return fail(ctx, 409, 'PARENT_INACTIVE', 'El artículo padre está inactivo.');
      ({ type, categoryId } = parent);
      parentId = parent.id;
    } else {
      const errors: Record<string, string> = {};
      if (!['insumo', 'intermedio', 'compuesto', 'reventa'].includes(String(type))) errors.type = 'Elige el tipo de artículo.';
      if (!categoryOf(categoryId)) errors.categoryId = 'Elige la categoría.';
      if (Object.keys(errors).length > 0) return invalid(ctx, errors);
    }
    const fields = fieldsOf(kind, null, type, null);
    if (!fields) return undefined;
    const item: InventoryItem = { id: ++sequence, kind, type, parentId, categoryId, ...fields, active: true, version: 1, createdAt: AT, updatedAt: AT, updatedBy: author };
    double.items.push(item);
    if (key) idempotency.set(`i:${key}`, item.id);
    record_(item.id, 'create', [{ field: 'name', before: null, after: item.name }]);
    ctx.status = 201;
    ctx.body = { item };
    return undefined;
  }

  const item = double.items.find((candidate) => candidate.id === Number(rawId));
  if (!item) return fail(ctx, 404, 'ITEM_NOT_FOUND', 'Artículo no encontrado.');
  const version = Number(record.version);
  const conflict = () => fail(ctx, 409, 'VERSION_CONFLICT', 'El artículo cambió mientras lo editabas: no se guardó nada.', { current: { id: item.id, version: item.version, updatedAt: item.updatedAt, updatedBy: item.updatedBy } });
  const bump = (changes: Partial<InventoryItem>) => Object.assign(item, changes, { version: item.version + 1, updatedAt: AT, updatedBy: author });

  if (ctx.method === 'GET' && action === undefined) {
    ctx.body = { item: detail(item), history: double.history.get(item.id) ?? [] };
    return undefined;
  }
  if (action === 'conversion') {
    const quantity = String(ctx.query.cantidad ?? '');
    if (!isDecimal(quantity)) return invalid(ctx, { cantidad: 'Escribe una cantidad con punto decimal y hasta 3 decimales.' });
    const unit = String(ctx.query.unidad ?? '');
    const base = item.baseUnit === null ? undefined : FIXED[item.baseUnit];
    const packaging = item.units.find((candidate) => candidate.name === unit);
    const fixed = FIXED[unit];
    const factor = packaging ? Number(packaging.factor) : fixed && base && fixed.magnitude === base.magnitude ? fixed.factor / base.factor : null;
    if (factor === null) return fail(ctx, 422, 'UNIT_CONVERSION_UNAVAILABLE', `No hay factor para convertir ${unit} a ${item.baseUnit ?? '?'} en este artículo.`);
    ctx.body = { quantity: decimal(Number(quantity) * factor), unit: item.baseUnit };
    return undefined;
  }
  if (action === 'desactivar') {
    if (version !== item.version) return conflict();
    const active = double.items.filter((candidate) => candidate.parentId === item.id && candidate.active);
    if (active.length > 0 && record.variants !== 'deactivate') return fail(ctx, 409, 'ITEM_HAS_ACTIVE_VARIANTS', `Tiene ${active.length} variantes activas: confirma que también se inactivan.`);
    const using = recipesUsing(double, [item.id, ...active.map((variant) => variant.id)]);
    if (using.length > 0 && record.recipes !== 'keep') return fail(ctx, 409, 'ITEM_IN_ACTIVE_RECIPES', 'Se usa en recetas vigentes: confirma que se inactiva.', { recipes: using });
    for (const variant of active) {
      Object.assign(variant, { active: false, version: variant.version + 1 });
      record_(variant.id, 'deactivate', [{ field: 'active', before: true, after: false }]);
    }
    bump({ active: false });
    record_(item.id, 'deactivate', [{ field: 'active', before: true, after: false }]);
    ctx.body = { item };
    return undefined;
  }
  if (action === 'reactivar') {
    if (version !== item.version) return conflict();
    if (nameTaken(item.name, item.id)) return fail(ctx, 409, 'ITEM_NAME_TAKEN', 'Ya hay un artículo activo con ese nombre.');
    bump({ active: true });
    record_(item.id, 'reactivate', [{ field: 'active', before: false, after: true }]);
    ctx.body = { item };
    return undefined;
  }
  // Edición.
  if (version !== item.version && record.overwrite !== true) return conflict();
  const fields = fieldsOf(item.kind, item.id, item.type, item);
  if (!fields) return undefined;
  const before = item.name;
  bump({ ...fields, ...(item.kind === 'variant' ? {} : { categoryId: Number(record.categoryId) }) });
  record_(item.id, record.overwrite === true ? 'overwrite_after_conflict' : 'update', before === item.name ? [] : [{ field: 'name', before, after: item.name }]);
  ctx.body = { item };
  return undefined;
}
