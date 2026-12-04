import type { Context } from 'koa';

import { IDEMPOTENCY_HEADER, type AdminUser, type InventoryCount, type InventoryCountLine, type InventoryItem } from '@restaurante/contracts';

/**
 * Doble de los conteos físicos de `/api/v1/admin/inventario/conteos` (REQ-F-052, RF-T4-4) para las pruebas de
 * las pantallas. Las reglas reales (existencia teórica, diferencias, documento Conteo) están en core y se prueban
 * en api/tests. Reglas mínimas para la interfaz: un solo conteo abierto (409 `COUNT_ALREADY_OPEN` con `countId`),
 * 422 por línea (cantidad con coma o vacía sin unidad, motivo vacío, «otro» sin nota), 409 `COUNT_CLOSED` y
 * captura de 50 en 50 sobre los artículos del doble y un artículo inactivo rechazado en `lines.N.item` al capturar o
 * aplicar (REQ-F-055). Cocina nunca llega aquí (403 en `api-double-inventory.ts`).
 */

const INACTIVE_ITEM = 'El artículo se inactivó: reactívalo para contarlo o cancela el conteo.';

export interface CountDouble {
  counts: InventoryCount[];
  lines: Map<number, Map<number, Omit<InventoryCountLine, 'item'>>>;
  /** Existencia de ahora por artículo (texto con 3 decimales); sin entrada, 0.000. */
  stock: Map<number, string>;
  /** Cuerpos recibidos, en orden. */
  writes: { path: string; body: Record<string, unknown>; key: string }[];
  /** La próxima escritura responde 503 `INVENTORY_BUSY`. */
  busyNext: boolean;
  /** La próxima escritura responde 413 `PAYLOAD_TOO_LARGE`. */
  tooLargeNext: boolean;
  /** Conteo abierto por cada `Idempotency-Key`: el reenvío responde 200 con el mismo conteo. */
  openedByKey: Map<string, number>;
}

const AT = '2026-11-26T10:00:00-06:00';
let sequence = 700;
let documents = 9500;

export const createCountDouble = (): CountDouble => ({ counts: [], lines: new Map(), stock: new Map(), writes: [], busyNext: false, tooLargeNext: false, openedByKey: new Map() });

function fail(ctx: Context, status: number, code: string, message: string, more: Record<string, unknown> = {}): void {
  ctx.status = status;
  ctx.body = { error: { code, message, ...more } };
}
const invalid = (ctx: Context, fields: Record<string, string>) => fail(ctx, 422, 'VALIDATION_FAILED', 'Los datos no son válidos: no se guardó nada.', { fields });
const thousandths = (text: string): number => Math.round(Number(text) * 1000);
const text3 = (value: number): string => `${value < 0 ? '-' : ''}${(Math.abs(value) / 1000).toFixed(3)}`;
const isZero = (text: string): boolean => /^-?0+\.0+$/.test(text);

export const isCountPath = (path: string): boolean => /^\/conteos(\/|$)/.test(path);

export function handleCounts(ctx: Context, double: CountDouble, items: readonly InventoryItem[], user: AdminUser, path: string, record: Record<string, unknown>): void {
  const key = ctx.get(IDEMPOTENCY_HEADER);
  if (ctx.method === 'POST') {
    double.writes.push({ path, body: record, key });
    if (double.busyNext) {
      double.busyNext = false;
      return fail(ctx, 503, 'INVENTORY_BUSY', 'El inventario está ocupado con otra escritura: inténtalo de nuevo en unos segundos. No se guardó nada.');
    }
    if (double.tooLargeNext) {
      double.tooLargeNext = false;
      return fail(ctx, 413, 'PAYLOAD_TOO_LARGE', 'El cuerpo de la petición es demasiado grande.');
    }
  }
  const stockItems = items.filter((item) => item.active && item.kind !== 'parent' && item.inventoriable && ['insumo', 'intermedio', 'reventa'].includes(item.type)).sort((a, b) => a.name.localeCompare(b.name, 'es'));
  const itemDto = (item: InventoryItem) => ({ id: item.id, name: item.name, type: item.type, baseUnit: item.baseUnit, active: item.active });
  const linesOf = (id: number) => double.lines.get(id) ?? new Map<number, Omit<InventoryCountLine, 'item'>>();
  const detail = (count: InventoryCount) => ({
    count,
    lines: [...linesOf(count.id).entries()].flatMap(([itemId, line]) => {
      const item = items.find((entry) => entry.id === itemId);
      return item ? [{ ...line, item: itemDto(item) }] : [];
    }).sort((a, b) => a.item.name.localeCompare(b.item.name, 'es')),
  });

  if (path === '/conteos' && ctx.method === 'GET') {
    ctx.body = { counts: [...double.counts].reverse(), page: { number: 1, size: 50, total: double.counts.length } };
    return;
  }
  if (path === '/conteos' && ctx.method === 'POST') {
    const replayed = double.counts.find((entry) => key !== '' && entry.id === double.openedByKey.get(key));
    if (replayed) {
      ctx.body = { count: replayed };
      return;
    }
    const open = double.counts.find((count) => count.status === 'abierto');
    if (open) return fail(ctx, 409, 'COUNT_ALREADY_OPEN', 'Ya hay un conteo abierto: termínalo o cancélalo antes de abrir otro.', { countId: open.id });
    const count: InventoryCount = { id: ++sequence, status: 'abierto', category: null, openedAt: AT, openedBy: user.name, closedAt: null, closedBy: null, documentId: null, version: 1 };
    double.counts.push(count);
    if (key !== '') double.openedByKey.set(key, count.id);
    ctx.status = 201;
    ctx.body = { count };
    return;
  }
  const match = /^\/conteos\/(\d+)(?:\/(captura|aplicar|cancelar))?$/.exec(path);
  const count = match ? double.counts.find((entry) => entry.id === Number(match[1])) : undefined;
  if (!match || !count) return fail(ctx, 404, 'COUNT_NOT_FOUND', 'Conteo no encontrado.');
  const action = match[2];
  if (!action && ctx.method === 'GET') {
    ctx.body = detail(count);
    return;
  }
  if (action === 'captura' && ctx.method === 'GET') {
    const lines = linesOf(count.id);
    ctx.body = {
      count,
      entries: stockItems.slice(0, 50).map((item) => ({ item: { ...itemDto(item), units: item.units }, quantity: double.stock.get(item.id) ?? '0.000', line: lines.get(item.id) ?? null })),
      page: { number: 1, size: 50, total: stockItems.length },
      captured: lines.size,
    };
    return;
  }
  if (ctx.method !== 'POST') return fail(ctx, 405, 'METHOD_NOT_ALLOWED', 'Método no permitido.');
  if (count.status !== 'abierto' && !(action === 'aplicar' && count.status === 'aplicado')) return fail(ctx, 409, 'COUNT_CLOSED', 'El conteo ya está cerrado (aplicado o cancelado): no se puede modificar.');

  if (action === 'captura') {
    const sent = Array.isArray(record.lines) ? (record.lines as Record<string, unknown>[]) : [];
    const errors: Record<string, string> = {};
    const lines = new Map(linesOf(count.id));
    sent.forEach((line, index) => {
      const quantity = typeof line.quantity === 'string' ? line.quantity : '';
      const itemId = Number(line.itemId);
      if (quantity === '') {
        lines.delete(itemId);
        return;
      }
      if (items.find((item) => item.id === itemId)?.active === false) {
        errors[`lines.${index}.item`] = INACTIVE_ITEM;
        return;
      }
      if (!/^\d{1,10}(\.\d{1,3})?$/.test(quantity)) {
        errors[`lines.${index}.quantity`] = 'Escribe un número sin signo, con punto decimal (p. ej. 24 o 0.355).';
        return;
      }
      const theoretical = double.stock.get(itemId) ?? '0.000';
      lines.set(itemId, { countedQuantity: text3(thousandths(quantity)), enteredQuantity: text3(thousandths(quantity)), enteredUnit: String(line.unit), theoreticalQuantity: theoretical, difference: text3(thousandths(quantity) - thousandths(theoretical)), reason: null, note: null, capturedAt: AT, capturedBy: user.name });
    });
    if (Object.keys(errors).length > 0) return invalid(ctx, errors);
    double.lines.set(count.id, lines);
    Object.assign(count, { version: count.version + 1 });
    ctx.body = { count, captured: lines.size };
    return;
  }
  if (action === 'aplicar') {
    if (count.status === 'aplicado') {
      ctx.body = { count, documentId: count.documentId, replayed: true };
      return;
    }
    const differences = detail(count).lines.filter((line) => !isZero(line.difference));
    if (linesOf(count.id).size === 0) return invalid(ctx, { lines: 'Captura al menos un artículo antes de aplicar el conteo.' });
    const sent = new Map((Array.isArray(record.lines) ? (record.lines as Record<string, unknown>[]) : []).map((line) => [Number(line.itemId), line]));
    const errors: Record<string, string> = {};
    differences.forEach((line, index) => {
      const given = sent.get(line.item.id);
      const reason = typeof given?.reason === 'string' ? given.reason : '';
      if (!line.item.active) errors[`lines.${index}.item`] = INACTIVE_ITEM;
      if (!['consumo_no_registrado', 'merma_no_registrada', 'error_captura', 'otro'].includes(reason)) errors[`lines.${index}.reason`] = 'Elige el motivo de la diferencia.';
      else if (reason === 'otro' && (typeof given?.note !== 'string' || given.note.trim() === '')) errors[`lines.${index}.note`] = 'Con el motivo «otro», explícalo en la nota.';
    });
    if (Object.keys(errors).length > 0) return invalid(ctx, errors);
    Object.assign(count, { status: 'aplicado', closedAt: AT, closedBy: user.name, documentId: differences.length > 0 ? ++documents : null, version: count.version + 1 });
    ctx.status = 201;
    ctx.body = { count, documentId: count.documentId, replayed: false };
    return;
  }
  Object.assign(count, { status: 'cancelado', closedAt: AT, closedBy: user.name, version: count.version + 1 });
  ctx.body = { count };
}
