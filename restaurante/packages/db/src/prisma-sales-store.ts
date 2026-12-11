import { IdempotencyRaceError, QUANTITY_SCALE, TOTAL_SCALE, formatDecimal, type InventoryStoreReader, type InventoryStoreTx } from '@restaurante/core/inventory';
import {
  CASH_ASSIGNMENTS,
  NO_DISCOUNT_REASONS,
  SALE_LINK_ACTIONS,
  SALE_STATUSES,
  SaleError,
  type CashAssignment,
  type NoDiscountReason,
  type Sale,
  type SaleLink,
  type SaleLinkAction,
  type SaleLinkChange,
  type SaleStatus,
  type SalesStore,
  type SalesStoreReader,
  type SalesStoreTx,
} from '@restaurante/core/sales';

import type { Database } from './client.ts';
import { isUniqueViolation } from './errors.ts';
import { cashReaderOn, cashTxOn } from './prisma-cash.ts';
import { tabReaderOn, tabTxOn } from './prisma-tabs.ts';
import { KARDEX_TRANSACTION, inventoryReaderOn, inventoryTxOn, runInventoryOperation } from './prisma-inventory-store.ts';
import { fromDateColumn, signed, toDateColumn } from './prisma-kardex.ts';
import { listBusiness } from './prisma-product-store.ts';
import type { Prisma } from './generated/prisma/client.ts';

/**
 * Ventas sobre Prisma/MySQL (REQ-F-056, E2 T1). Compone las lecturas y escrituras del inventario sobre la misma
 * transacción: la venta y su documento `venta` se escriben juntos (RF-4) con la semántica de `kardexTransaction`
 * (READ COMMITTED, bloqueo de filas en orden, reintento ante interbloqueo y espera agotada = 503).
 *
 * - Venta, líneas, pagos e historial de enlaces solo se insertan; de la venta solo se actualizan el estado y las
 *   columnas `cancel_*` al anularla (`npm run lint` lo impone).
 * - El folio (DT-1) sale de `sale_folio` con `INSERT … ON DUPLICATE KEY UPDATE`: incrementa y bloquea la fila
 *   hasta el fin de la transacción, y la crea si falta (p. ej. tras el TRUNCATE de las pruebas).
 * - Una clave de idempotencia repetida (P2002 en `sale.idempotency_key`) es IdempotencyRaceError.
 * - Decimales sin coma flotante: se leen con `signed` y se escriben como texto.
 * - Caja (REQ-F-057): las operaciones de `prisma-cash.ts` comparten estas transacciones. La forma de pago se
 *   lee tal cual: la llave foránea al catálogo garantiza que existe (DT-T2-2).
 * - Mesas y cuentas (REQ-F-058): las de `prisma-tabs.ts`, también sobre estas transacciones. La venta de un
 *   comensal guarda su cuenta, su comensal y sus mesas (`sale_table`) al insertarse.
 */

type Tx = Prisma.TransactionClient;

const SALE_INCLUDE = {
  lines: { orderBy: { line: 'asc' } },
  payments: { orderBy: { position: 'asc' } },
  tables: { orderBy: { tableId: 'asc' } },
} as const satisfies Prisma.SaleInclude;
type SaleRow = Prisma.SaleGetPayload<{ include: typeof SALE_INCLUDE }>;
type LinkRow = Prisma.SaleLinkGetPayload<object>;
type LinkChangeRow = Prisma.SaleLinkChangeGetPayload<object>;

const optional = (value: Prisma.Decimal | null, scale: number): bigint | null => (value === null ? null : signed(value, scale));
const text = (value: bigint | null, scale: number): string | null => (value === null ? null : formatDecimal(value, scale));

/** Valor de una lista cerrada leído de la base: uno desconocido (de una versión posterior) no rompe la lectura. */
function oneOf<T extends string>(list: readonly T[], value: string | null, fallback: T): T {
  return value !== null && (list as readonly string[]).includes(value) ? (value as T) : fallback;
}

function toSale(row: SaleRow): Sale {
  return {
    id: row.id,
    folio: row.folio,
    business: row.business,
    status: oneOf<SaleStatus>(SALE_STATUSES, row.status, 'vigente'),
    soldAt: row.soldAt,
    recordedAt: row.recordedAt,
    businessDate: fromDateColumn(row.businessDate),
    totalCents: row.totalCents,
    costTotal: signed(row.costTotal, TOTAL_SCALE),
    costIncomplete: row.costIncomplete,
    noDiscount: row.noDiscount,
    lateNote: row.lateNote,
    documentId: row.documentId,
    idempotencyKey: row.idempotencyKey,
    requestHash: row.requestHash,
    actorId: row.actorId,
    actorName: row.actorName,
    cancelledAt: row.cancelledAt,
    cancelReason: row.cancelReason,
    cancelledById: row.cancelledById,
    cancelledByName: row.cancelledByName,
    cancelDocumentId: row.cancelDocumentId,
    lines: row.lines.map((line) => ({
      line: line.line,
      productId: line.productId,
      unitKey: line.unitKey,
      productName: line.productName,
      unitLabel: line.unitLabel,
      unitPriceCents: line.unitPriceCents,
      quantity: line.quantity,
      amountCents: line.amountCents,
      itemId: line.itemId,
      linkQuantity: optional(line.linkQuantity, QUANTITY_SCALE),
      variantItemId: line.variantItemId,
      recipeVersionId: line.recipeVersionId,
      costValue: optional(line.costValue, TOTAL_SCALE),
      costIncomplete: line.costIncomplete,
      noDiscountReason: line.noDiscountReason === null ? null : oneOf<NoDiscountReason>(NO_DISCOUNT_REASONS, line.noDiscountReason, 'sin_enlace'),
    })),
    payments: row.payments.map((payment) => ({ method: payment.method, amountCents: payment.amountCents })),
    tipCents: row.tipCents,
    tipMethod: row.tipMethod,
    cashSessionId: row.cashSessionId,
    cashAssignment: row.cashAssignment === null ? null : oneOf<CashAssignment>(CASH_ASSIGNMENTS, row.cashAssignment, 'sesion'),
    tab: row.tabId === null || row.tabDinerId === null ? null : { tabId: row.tabId, dinerId: row.tabDinerId, tableIds: row.tables.map((entry) => entry.tableId) },
  };
}

const toLink = (row: LinkRow): SaleLink => ({
  unitKey: row.unitKey,
  business: row.business,
  productId: row.productId,
  itemId: row.itemId,
  quantity: signed(row.quantity, QUANTITY_SCALE),
  version: row.version,
  updatedAt: row.updatedAt,
  updatedById: row.updatedById,
  updatedByName: row.updatedByName,
});

const toLinkChange = (row: LinkChangeRow): SaleLinkChange => ({
  id: row.id,
  unitKey: row.unitKey,
  business: row.business,
  productId: row.productId,
  unitLabel: row.unitLabel,
  action: oneOf<SaleLinkAction>(SALE_LINK_ACTIONS, row.action, 'cambiar'),
  itemIdBefore: row.itemIdBefore,
  itemNameBefore: row.itemNameBefore,
  quantityBefore: optional(row.quantityBefore, QUANTITY_SCALE),
  itemIdAfter: row.itemIdAfter,
  itemNameAfter: row.itemNameAfter,
  quantityAfter: optional(row.quantityAfter, QUANTITY_SCALE),
  at: row.at,
  actorId: row.actorId,
  actorName: row.actorName,
});

function salesReaderOn(client: Tx): Omit<SalesStoreReader, keyof InventoryStoreReader> {
  return {
    ...cashReaderOn(client),
    ...tabReaderOn(client),
    async outOfCutSales({ page, pageSize }) {
      const where: Prisma.SaleWhereInput = { cashAssignment: 'fuera_de_corte' };
      const [rows, total] = await Promise.all([client.sale.findMany({ where, include: SALE_INCLUDE, orderBy: { id: 'desc' }, skip: (page - 1) * pageSize, take: pageSize }), client.sale.count({ where })]);
      return { sales: rows.map(toSale), total };
    },
    productsOf: (business) => listBusiness(client, business),
    async saleById(id) {
      const row = await client.sale.findUnique({ where: { id }, include: SALE_INCLUDE });
      return row ? toSale(row) : null;
    },
    async saleByIdempotencyKey(key) {
      const row = await client.sale.findUnique({ where: { idempotencyKey: key }, include: SALE_INCLUDE });
      return row ? toSale(row) : null;
    },
    async listSales({ from, to, business, status, page, pageSize }) {
      const where: Prisma.SaleWhereInput = {
        businessDate: { gte: toDateColumn(from), lte: toDateColumn(to) },
        ...(business === null ? {} : { business }),
        ...(status === null ? {} : { status }),
      };
      const [rows, total] = await Promise.all([
        client.sale.findMany({ where, include: SALE_INCLUDE, orderBy: { id: 'desc' }, skip: (page - 1) * pageSize, take: pageSize }),
        client.sale.count({ where }),
      ]);
      return { sales: rows.map(toSale), total };
    },
    async pendingLines({ from, to, page, pageSize }) {
      const where: Prisma.SaleLineWhereInput = {
        OR: [{ noDiscountReason: { not: null } }, { costIncomplete: true }],
        sale: { status: 'vigente', businessDate: { gte: toDateColumn(from), lte: toDateColumn(to) } },
      };
      const [rows, total] = await Promise.all([
        client.saleLine.findMany({
          where,
          include: { sale: { select: { id: true, folio: true, business: true, businessDate: true, soldAt: true, actorName: true } } },
          orderBy: [{ saleId: 'desc' }, { line: 'asc' }],
          skip: (page - 1) * pageSize,
          take: pageSize,
        }),
        client.saleLine.count({ where }),
      ]);
      return {
        rows: rows.map((row) => ({
          sale: { ...row.sale, businessDate: fromDateColumn(row.sale.businessDate) },
          line: {
            line: row.line,
            productId: row.productId,
            unitKey: row.unitKey,
            productName: row.productName,
            unitLabel: row.unitLabel,
            unitPriceCents: row.unitPriceCents,
            quantity: row.quantity,
            amountCents: row.amountCents,
            itemId: row.itemId,
            linkQuantity: optional(row.linkQuantity, QUANTITY_SCALE),
            variantItemId: row.variantItemId,
            recipeVersionId: row.recipeVersionId,
            costValue: optional(row.costValue, TOTAL_SCALE),
            costIncomplete: row.costIncomplete,
            noDiscountReason: row.noDiscountReason === null ? null : oneOf<NoDiscountReason>(NO_DISCOUNT_REASONS, row.noDiscountReason, 'sin_enlace'),
          },
        })),
        total,
      };
    },
    async lastBusinessOf(actorId) {
      const row = await client.sale.findFirst({ where: { actorId }, orderBy: { id: 'desc' }, select: { business: true } });
      return row?.business ?? null;
    },
    async linksOf(business) {
      return (await client.saleLink.findMany({ where: { business }, orderBy: { unitKey: 'asc' } })).map(toLink);
    },
    async linksByKeys(keys) {
      if (keys.length === 0) return [];
      return (await client.saleLink.findMany({ where: { unitKey: { in: [...keys] } } })).map(toLink);
    },
    async linkHistory(unitKey) {
      return (await client.saleLinkChange.findMany({ where: { unitKey }, orderBy: { id: 'desc' } })).map(toLinkChange);
    },
  };
}

function salesTxOn(tx: Tx): Omit<SalesStoreTx, keyof InventoryStoreTx> {
  return {
    ...salesReaderOn(tx),
    ...cashTxOn(tx),
    ...tabTxOn(tx),
    async lockSale(id) {
      const rows = await tx.$queryRaw<{ id: number }[]>`SELECT id FROM sale WHERE id = ${id} FOR UPDATE`;
      return rows.length > 0;
    },
    async nextFolio() {
      await tx.$executeRaw`INSERT INTO sale_folio (id, last) VALUES (1, 1) ON DUPLICATE KEY UPDATE last = last + 1`;
      const rows = await tx.$queryRaw<{ last: number }[]>`SELECT last FROM sale_folio WHERE id = 1`;
      const folio = Number(rows[0]?.last);
      if (!Number.isSafeInteger(folio) || folio < 1) throw new Error('Folio inválido en la base de datos');
      return folio;
    },
    async insertSale(sale) {
      try {
        const row = await tx.sale.create({
          data: {
            folio: sale.folio,
            business: sale.business,
            status: sale.status,
            soldAt: sale.soldAt,
            recordedAt: sale.recordedAt,
            businessDate: toDateColumn(sale.businessDate),
            totalCents: sale.totalCents,
            costTotal: formatDecimal(sale.costTotal, TOTAL_SCALE),
            costIncomplete: sale.costIncomplete,
            noDiscount: sale.noDiscount,
            lateNote: sale.lateNote,
            documentId: sale.documentId,
            idempotencyKey: sale.idempotencyKey,
            requestHash: sale.requestHash,
            actorId: sale.actorId,
            actorName: sale.actorName,
            tipCents: sale.tipCents,
            tipMethod: sale.tipMethod,
            cashSessionId: sale.cashSessionId,
            cashAssignment: sale.cashAssignment,
            tabId: sale.tab?.tabId ?? null,
            tabDinerId: sale.tab?.dinerId ?? null,
            ...(sale.tab === null ? {} : { tables: { create: sale.tab.tableIds.map((tableId) => ({ tableId })) } }),
            lines: {
              create: sale.lines.map((line) => ({
                line: line.line,
                productId: line.productId,
                unitKey: line.unitKey,
                productName: line.productName,
                unitLabel: line.unitLabel,
                unitPriceCents: line.unitPriceCents,
                quantity: line.quantity,
                amountCents: line.amountCents,
                itemId: line.itemId,
                linkQuantity: text(line.linkQuantity, QUANTITY_SCALE),
                variantItemId: line.variantItemId,
                recipeVersionId: line.recipeVersionId,
                costValue: text(line.costValue, TOTAL_SCALE),
                costIncomplete: line.costIncomplete,
                noDiscountReason: line.noDiscountReason,
              })),
            },
            payments: { create: sale.payments.map((payment, index) => ({ position: index + 1, method: payment.method, amountCents: payment.amountCents })) },
          },
          include: SALE_INCLUDE,
        });
        return toSale(row);
      } catch (err) {
        if (isUniqueViolation(err)) throw new IdempotencyRaceError();
        throw err;
      }
    },
    async cancelSale(id, cancellation) {
      const { count } = await tx.sale.updateMany({
        where: { id, status: 'vigente' },
        data: {
          status: 'anulada',
          cancelledAt: cancellation.cancelledAt,
          cancelReason: cancellation.cancelReason,
          cancelledById: cancellation.cancelledById,
          cancelledByName: cancellation.cancelledByName,
          cancelDocumentId: cancellation.cancelDocumentId,
        },
      });
      return count === 1;
    },
    async lockLink(unitKey) {
      const rows = await tx.$queryRaw<{ unit_key: string }[]>`SELECT unit_key FROM sale_link WHERE unit_key = ${unitKey} FOR UPDATE`;
      if (rows.length === 0) return null;
      const row = await tx.saleLink.findUnique({ where: { unitKey } });
      return row ? toLink(row) : null;
    },
    async saveLink(link) {
      const data = {
        business: link.business,
        productId: link.productId,
        itemId: link.itemId,
        quantity: formatDecimal(link.quantity, QUANTITY_SCALE),
        version: link.version,
        updatedAt: link.updatedAt,
        updatedById: link.updatedById,
        updatedByName: link.updatedByName,
      };
      await tx.saleLink.upsert({ where: { unitKey: link.unitKey }, create: { unitKey: link.unitKey, ...data }, update: data });
    },
    async removeLink(unitKey) {
      await tx.saleLink.delete({ where: { unitKey } });
    },
    async addLinkChange(change) {
      await tx.saleLinkChange.create({
        data: {
          unitKey: change.unitKey,
          business: change.business,
          productId: change.productId,
          unitLabel: change.unitLabel,
          action: change.action,
          itemIdBefore: change.itemIdBefore,
          itemNameBefore: change.itemNameBefore,
          quantityBefore: text(change.quantityBefore, QUANTITY_SCALE),
          itemIdAfter: change.itemIdAfter,
          itemNameAfter: change.itemNameAfter,
          quantityAfter: text(change.quantityAfter, QUANTITY_SCALE),
          at: change.at,
          actorId: change.actorId,
          actorName: change.actorName,
        },
      });
    },
  };
}

const isSaleError = (err: unknown): boolean => err instanceof SaleError;
const READ_TX = Object.freeze({ maxWait: 5000, timeout: 10_000 } as const);

export function createPrismaSalesStore({ prisma }: { prisma: Database }): SalesStore {
  if (!prisma) throw new TypeError('createPrismaSalesStore requiere el cliente de la base de datos');
  return Object.freeze<SalesStore>({
    read: (task) => runInventoryOperation(() => prisma.$transaction((tx) => task({ ...inventoryReaderOn(tx), ...salesReaderOn(tx) }), READ_TX), isSaleError),
    saleTransaction: (task) =>
      runInventoryOperation(() => prisma.$transaction((tx) => task({ ...inventoryTxOn(tx), ...salesTxOn(tx) }), KARDEX_TRANSACTION), isSaleError),
  });
}
