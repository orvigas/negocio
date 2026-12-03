import {
  CountAlreadyOpenError,
  QUANTITY_SCALE,
  formatDecimal,
  type CountLine,
  type InventoryCount,
  type InventoryStoreReader,
  type InventoryStoreTx,
} from '@restaurante/core/inventory';

import { isUniqueViolation } from './errors.ts';
import type { Prisma } from './generated/prisma/client.ts';

/**
 * Conteos físicos sobre Prisma/MySQL (REQ-F-052, RF-T4-4): cabecera y líneas que compone
 * `prisma-inventory-store.ts`.
 *
 * - `open_slot` = 1 mientras el conteo está abierto y NULL después; su índice único rechaza un segundo conteo
 *   abierto aunque lleguen dos aperturas a la vez (CountAlreadyOpenError).
 * - Las líneas se crean, se reemplazan y se borran solo con el conteo abierto y bloqueado (`lockCount`); al
 *   aplicar se guarda su motivo. Los documentos y movimientos del Kardex siguen sin updates ni deletes.
 * - Cantidades con signo como texto, sin coma flotante.
 */

type Tx = Prisma.TransactionClient;
type CountRow = Prisma.InventoryCountGetPayload<object>;
type LineRow = Prisma.InventoryCountLineGetPayload<object>;

/** DECIMAL con signo -> bigint con escala 3, sin coma flotante. */
function quantity(value: Prisma.Decimal): bigint {
  const text = value.toFixed(QUANTITY_SCALE);
  if (!/^-?\d+\.\d{3}$/.test(text)) throw new Error('Decimal inválido en la base de datos');
  const negative = text.startsWith('-');
  const result = BigInt((negative ? text.slice(1) : text).replace('.', ''));
  return negative ? -result : result;
}

const toCount = (row: CountRow): InventoryCount => ({
  id: row.id,
  status: row.status,
  categoryId: row.categoryId,
  openedAt: row.openedAt,
  openedById: row.openedById,
  openedByName: row.openedByName,
  closedAt: row.closedAt,
  closedById: row.closedById,
  closedByName: row.closedByName,
  documentId: row.documentId,
  version: row.version,
});

const toLine = (row: LineRow): CountLine => ({
  countId: row.countId,
  itemId: row.itemId,
  countedQuantity: quantity(row.countedQuantity),
  enteredQuantity: quantity(row.enteredQuantity),
  enteredUnit: row.enteredUnit,
  theoreticalQuantity: quantity(row.theoreticalQuantity),
  reason: row.reason,
  note: row.note,
  capturedAt: row.capturedAt,
  capturedById: row.capturedById,
  capturedByName: row.capturedByName,
});

const lineData = (line: CountLine) => ({
  countedQuantity: formatDecimal(line.countedQuantity, QUANTITY_SCALE),
  enteredQuantity: formatDecimal(line.enteredQuantity, QUANTITY_SCALE),
  enteredUnit: line.enteredUnit,
  theoreticalQuantity: formatDecimal(line.theoreticalQuantity, QUANTITY_SCALE),
  reason: line.reason,
  note: line.note,
  capturedAt: line.capturedAt,
  capturedById: line.capturedById,
  capturedByName: line.capturedByName,
});

type CountReader = Pick<InventoryStoreReader, 'getCount' | 'openCount' | 'countByDocumentId' | 'listCounts' | 'countLines'>;

export function countReaderOn(client: Tx): CountReader {
  return {
    async getCount(id) {
      const row = await client.inventoryCount.findUnique({ where: { id } });
      return row ? toCount(row) : null;
    },
    async openCount() {
      const row = await client.inventoryCount.findUnique({ where: { openSlot: 1 } });
      return row ? toCount(row) : null;
    },
    async countByDocumentId(documentId) {
      const row = await client.inventoryCount.findUnique({ where: { documentId } });
      return row ? toCount(row) : null;
    },
    async listCounts(page, pageSize) {
      const [total, rows] = await Promise.all([client.inventoryCount.count(), client.inventoryCount.findMany({ orderBy: { id: 'desc' }, skip: (page - 1) * pageSize, take: pageSize })]);
      return { counts: rows.map(toCount), total };
    },
    async countLines(countId) {
      return (await client.inventoryCountLine.findMany({ where: { countId } })).map(toLine);
    },
  };
}

type CountTx = Pick<InventoryStoreTx, 'lockCount' | 'insertCount' | 'updateCount' | 'saveCountLines'>;

export function countTxOn(tx: Tx): CountTx {
  return {
    async lockCount(id) {
      const rows = await tx.$queryRaw<{ id: number }[]>`SELECT id FROM inventory_count WHERE id = ${id} FOR UPDATE`;
      return rows.length > 0;
    },

    async insertCount(count) {
      try {
        const row = await tx.inventoryCount.create({
          data: {
            status: count.status,
            openSlot: count.status === 'abierto' ? 1 : null,
            categoryId: count.categoryId,
            openedAt: count.openedAt,
            openedById: count.openedById,
            openedByName: count.openedByName,
            closedAt: count.closedAt,
            closedById: count.closedById,
            closedByName: count.closedByName,
            documentId: count.documentId,
          },
        });
        return toCount(row);
      } catch (err) {
        // La única clave única que puede chocar al abrir: `open_slot` (otro conteo abierto).
        if (isUniqueViolation(err)) throw new CountAlreadyOpenError(null);
        throw err;
      }
    },

    async updateCount(count) {
      await tx.inventoryCount.update({
        where: { id: count.id },
        data: {
          status: count.status,
          openSlot: count.status === 'abierto' ? 1 : null,
          closedAt: count.closedAt,
          closedById: count.closedById,
          closedByName: count.closedByName,
          documentId: count.documentId,
          version: count.version,
        },
      });
    },

    async saveCountLines(countId, lines, removedItemIds) {
      if (removedItemIds.length > 0) await tx.inventoryCountLine.deleteMany({ where: { countId, itemId: { in: [...removedItemIds] } } });
      for (const line of lines) {
        const data = lineData(line);
        await tx.inventoryCountLine.upsert({ where: { countId_itemId: { countId, itemId: line.itemId } }, create: { countId, itemId: line.itemId, ...data }, update: data });
      }
    },
  };
}
