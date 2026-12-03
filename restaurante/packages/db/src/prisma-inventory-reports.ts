import { TOTAL_SCALE, type InventoryStoreReader } from '@restaurante/core/inventory';

import type { Prisma } from './generated/prisma/client.ts';
import { DOCUMENT_INCLUDE, toDateColumn, toDocument, toMovement } from './prisma-kardex.ts';

/**
 * Lecturas de los reportes del inventario sobre Prisma/MySQL (REQ-F-053, T5). Solo lectura (RN-T5-7):
 * aquí no hay ninguna escritura. Índices de la migración `inventario_reportes` (DT-T5-4):
 * `inventory_movement (recorded_at, id)` para el Kardex filtrable, `inventory_movement (item_id, recorded_at)`
 * para el último movimiento hasta un instante y `inventory_document (type, occurred_on)` para las compras.
 */

type Tx = Prisma.TransactionClient;

type ReportReader = Pick<InventoryStoreReader, 'reportMovements' | 'lastMovementsBefore' | 'listPurchases' | 'documentLineTotals' | 'itemPurchases' | 'documentAuthors'>;

/** DECIMAL(19,4) de una suma -> bigint con escala 4 (sin coma flotante). */
function totalOf(value: Prisma.Decimal | null): bigint {
  if (value === null) return 0n;
  const text = value.toFixed(TOTAL_SCALE);
  const negative = text.startsWith('-');
  const [integer = '0', fraction = ''] = (negative ? text.slice(1) : text).split('.');
  const result = BigInt(integer) * 10n ** BigInt(TOTAL_SCALE) + BigInt(fraction.padEnd(TOTAL_SCALE, '0') || '0');
  return negative ? -result : result;
}

export function reportReaderOn(client: Tx): ReportReader {
  return {
    async reportMovements(query) {
      const where: Prisma.InventoryMovementWhereInput = { recordedAt: { gte: query.from, lt: query.to } };
      if (query.itemId !== null) where.itemId = query.itemId;
      if (query.categoryId !== null) where.item = { categoryId: query.categoryId };
      if (query.type !== null) where.type = query.type;
      if (query.actorId !== null) where.actorId = query.actorId;
      if (query.documentId !== null) where.documentId = query.documentId;
      const [total, rows] = await Promise.all([
        client.inventoryMovement.count({ where }),
        client.inventoryMovement.findMany({ where, orderBy: [{ recordedAt: 'asc' }, { id: 'asc' }], skip: (query.page - 1) * query.pageSize, take: query.pageSize }),
      ]);
      return { movements: rows.map(toMovement), total };
    },

    async lastMovementsBefore(before, itemIds) {
      if (itemIds !== null && itemIds.length === 0) return [];
      const where: Prisma.InventoryMovementWhereInput = { recordedAt: { lt: before } };
      if (itemIds !== null) where.itemId = { in: [...itemIds] };
      // MAX(id) por artículo: el id crece con el orden de registro, igual que `seq` dentro del artículo, y lo
      // resuelve el índice (item_id, recorded_at) sin leer filas (el id va en toda entrada de índice de InnoDB).
      const last = await client.inventoryMovement.groupBy({ by: ['itemId'], where, _max: { id: true } });
      const ids = last.flatMap((row) => (row._max.id === null ? [] : [row._max.id]));
      if (ids.length === 0) return [];
      return (await client.inventoryMovement.findMany({ where: { id: { in: ids } }, orderBy: { itemId: 'asc' } })).map(toMovement);
    },

    async listPurchases(query) {
      const where: Prisma.InventoryDocumentWhereInput = { type: 'compra', occurredOn: { gte: toDateColumn(query.from), lte: toDateColumn(query.to) } };
      if (query.supplierId !== null) where.supplierId = query.supplierId;
      if (query.itemId !== null) where.movements = { some: { itemId: query.itemId } };
      const [total, rows] = await Promise.all([
        client.inventoryDocument.count({ where }),
        client.inventoryDocument.findMany({ where, include: DOCUMENT_INCLUDE, orderBy: [{ occurredOn: 'asc' }, { id: 'asc' }], skip: (query.page - 1) * query.pageSize, take: query.pageSize }),
      ]);
      return { documents: rows.map(toDocument), total };
    },

    async documentLineTotals(documentIds) {
      const totals = new Map<number, bigint>(documentIds.map((id) => [id, 0n]));
      if (documentIds.length === 0) return totals;
      const rows = await client.inventoryMovement.groupBy({ by: ['documentId'], where: { documentId: { in: [...documentIds] } }, _sum: { lineTotal: true } });
      for (const row of rows) totals.set(row.documentId, totalOf(row._sum.lineTotal));
      return totals;
    },

    async itemPurchases(itemId) {
      const rows = await client.inventoryMovement.findMany({ where: { itemId, type: 'compra' }, include: { document: { include: DOCUMENT_INCLUDE } }, orderBy: { id: 'asc' } });
      return rows.map((row) => ({ movement: toMovement(row), document: toDocument(row.document) }));
    },

    async documentAuthors() {
      const rows = await client.inventoryDocument.groupBy({ by: ['actorId', 'actorName'], where: { actorId: { not: null } }, _max: { id: true } });
      const latest = new Map<number, { name: string; id: number }>();
      for (const row of rows) {
        if (row.actorId === null) continue;
        const known = latest.get(row.actorId);
        const id = row._max.id ?? 0;
        if (!known || id > known.id) latest.set(row.actorId, { name: row.actorName, id });
      }
      return [...latest].map(([id, { name }]) => ({ id, name }));
    },
  };
}
