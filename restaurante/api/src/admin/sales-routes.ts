import {
  CASH_ERROR_CODES,
  SALES_ERROR_CODES as CODES,
  saleAnyResponseSchema,
  saleLinkHistoryResponseSchema,
  saleLinkItemsResponseSchema,
  saleLinkListResponseSchema,
  saleLinkWriteResponseSchema,
  saleListCashierResponseSchema,
  saleListResponseSchema,
  saleOptionsResponseSchema,
  salePendingResponseSchema,
  salePreviewCashierResponseSchema,
  salePreviewResponseSchema,
  saleWriteAnyResponseSchema,
  salesPaths,
  type SaleCashierDto,
  type SaleDto,
  type SaleLinkDto,
  type SaleUnitDto,
} from '@restaurante/contracts';
import { hasSalesPermission, type UserRecord } from '@restaurante/core/identity';
import { COST_SCALE, InventoryBusyError, formatDecimal, type InventoryItem } from '@restaurante/core/inventory';
import {
  CashClosedDuringSaleError,
  CashSessionClosedError,
  SaleAlreadyCancelledError,
  SaleForbiddenError,
  SaleKeyReusedError,
  SaleLinkConflictError,
  SaleNotFoundError,
  SalePriceChangedError,
  SaleValidationError,
  suggestedTips,
  type CashRepository,
  type PaymentMethodRepository,
  type Sale,
  type SaleActor,
  type SaleLink,
  type SaleLinkRepository,
  type SaleRepository,
  type SaleUnit,
} from '@restaurante/core/sales';
import { toZonedIsoString, type Logger } from '@restaurante/core/shared';

import { ApiHttpError } from '../errors.ts';
import type { AdminAccess, AdminAuth } from './access.ts';
import { idempotencyKey, inventoryBusy, routeId, type Handler, type RouteContext } from './inventory-shared.ts';
import { createResponder, isRecord, validationFailed } from './responses.ts';

/**
 * Ventas en `/api/v1/admin/ventas` (REQ-F-056, E2 T1; PR 2), con las reglas de `core/sales`. Contrato y
 * permisos en `packages/contracts/sales.ts`. Orden: sesión (401) -> permiso de ventas (403) -> CSRF en las
 * escrituras (403) -> id (404) -> cuerpo (422) -> dominio (404, 409, 422) -> 503 si el inventario o la base
 * no responden. El precio y el total los calcula el servidor: el navegador solo manda unidades y cantidades.
 * Sin el permiso de costos, las respuestas no llevan campos de costo (esquemas `costsVisible: false`).
 * Los logs llevan ids, folio, negocio y conteos: nunca importes de pago, notas ni motivos.
 */

export interface SalesRoutes {
  options: Handler;
  preview: Handler;
  create: Handler;
  list: Handler;
  get: Handler;
  cancel: Handler;
  pending: Handler;
  links: Handler;
  linkItems: Handler;
  setLink: Handler;
  removeLink: Handler;
  linkHistory: Handler;
}

export const SALES_BODY_LIMIT = 64 * 1024;
const SALE_FIELDS = ['business', 'lines', 'payments', 'expectedTotalCents', 'soldAt', 'lateNote', 'tip', 'tipConfirmed'] as const;
const TIP_FIELDS = ['amountCents', 'method'] as const;
const PREVIEW_FIELDS = ['business', 'lines'] as const;
const LINE_FIELDS = ['unitKey', 'quantity', 'variantItemId'] as const;
const PAYMENT_FIELDS = ['method', 'amountCents'] as const;

const queryValue = (value: string | string[] | undefined): unknown => (value === undefined || value === '' ? undefined : value);
const cost = (value: bigint | null): string | null => (value === null ? null : formatDecimal(value, COST_SCALE));
const quantity = (value: bigint): string => formatDecimal(value);
const actorOf = ({ user }: AdminAuth): SaleActor => ({ id: user.id, name: user.displayName });
const can = (user: UserRecord, permission: Parameters<typeof hasSalesPermission>[1]) => hasSalesPermission(user, permission);

/** Campos desconocidos de cada elemento de una lista del cuerpo (`lines.0.x`): 422 sin escribir nada. */
function unknownEntryFields(list: unknown, name: string, allowed: readonly string[]): Record<string, string> {
  const fields: Record<string, string> = {};
  if (!Array.isArray(list)) return fields;
  for (const [index, entry] of list.entries()) {
    if (!isRecord(entry)) continue;
    for (const key of Object.keys(entry)) if (!allowed.includes(key)) fields[`${name}.${index}.${key}`] = 'Campo desconocido.';
  }
  return fields;
}

const unitDto = (unit: SaleUnit): SaleUnitDto => ({ key: unit.key, business: unit.business, productId: unit.productId, kind: unit.kind, productName: unit.productName, label: unit.label, priceCents: unit.priceCents, available: unit.available });
const linkItemDto = (item: InventoryItem) => ({ id: item.id, name: item.name, kind: item.kind, type: item.type, baseUnit: item.baseUnit, active: item.active });

/** Nombre visible de cada forma de pago (REQ-F-057): el vigente del catálogo, o el código si no está. */
type MethodNames = ReadonlyMap<string, string>;

export function createSalesRoutes({
  access,
  sales,
  links,
  methods,
  cash,
  timeZone,
  logger,
}: {
  access: AdminAccess;
  sales: SaleRepository;
  links: SaleLinkRepository;
  /** Catálogo de formas de pago (REQ-F-057): nombres de las respuestas y formas activas del punto de venta. */
  methods: PaymentMethodRepository;
  /** Caja (REQ-F-057): si está abierta, en las opciones del punto de venta. */
  cash: CashRepository;
  timeZone: string;
  logger: Logger;
}): SalesRoutes {
  const { send, closedBody } = createResponder(logger);
  const iso = (date: Date) => toZonedIsoString(date, timeZone);
  const saleNotFound = () => new ApiHttpError(404, CODES.SALE_NOT_FOUND, 'Venta no encontrada.');
  const onlyToday = () => new ApiHttpError(403, 'FORBIDDEN_ROLE', 'Solo puedes consultar las ventas de hoy.');

  const linkDto = (link: SaleLink): SaleLinkDto => ({ unitKey: link.unitKey, itemId: link.itemId, quantity: quantity(link.quantity), version: link.version, updatedAt: iso(link.updatedAt), updatedBy: link.updatedByName });

  const methodNames = async (): Promise<MethodNames> => new Map((await methods.list()).map((method) => [method.code, method.name]));
  const paymentsDto = (sale: Sale, names: MethodNames) => sale.payments.map((payment) => ({ method: payment.method, name: names.get(payment.method) ?? payment.method, amountCents: payment.amountCents }));
  const tipDto = (sale: Sale, names: MethodNames) => (sale.tipMethod === null || sale.tipCents === 0 ? null : { amountCents: sale.tipCents, method: sale.tipMethod, name: names.get(sale.tipMethod) ?? sale.tipMethod });

  const cashierDto = (sale: Sale, names: MethodNames): SaleCashierDto => ({
    id: sale.id,
    folio: sale.folio,
    business: sale.business,
    status: sale.status,
    soldAt: iso(sale.soldAt),
    recordedAt: iso(sale.recordedAt),
    businessDate: sale.businessDate,
    totalCents: sale.totalCents,
    noDiscount: sale.noDiscount,
    lateNote: sale.lateNote,
    author: sale.actorName,
    cancelledAt: sale.cancelledAt ? iso(sale.cancelledAt) : null,
    cancelReason: sale.cancelReason,
    cancelledBy: sale.cancelledByName,
    payments: paymentsDto(sale, names),
    tip: tipDto(sale, names),
    cashAssignment: sale.cashAssignment,
    lines: sale.lines.map((line) => ({
      line: line.line,
      productId: line.productId,
      unitKey: line.unitKey,
      productName: line.productName,
      unitLabel: line.unitLabel,
      unitPriceCents: line.unitPriceCents,
      quantity: line.quantity,
      amountCents: line.amountCents,
      noDiscountReason: line.noDiscountReason,
    })),
  });
  const saleDto = (sale: Sale, names: MethodNames): SaleDto => {
    const base = cashierDto(sale, names);
    return {
      ...base,
      costTotal: formatDecimal(sale.costTotal, COST_SCALE),
      costIncomplete: sale.costIncomplete,
      documentId: sale.documentId,
      cancelDocumentId: sale.cancelDocumentId,
      lines: sale.lines.map((line, index) => ({
        ...(base.lines[index] as SaleCashierDto['lines'][number]),
        itemId: line.itemId,
        linkQuantity: line.linkQuantity === null ? null : quantity(line.linkQuantity),
        variantItemId: line.variantItemId,
        recipeVersionId: line.recipeVersionId,
        costValue: cost(line.costValue),
        costIncomplete: line.costIncomplete,
      })),
    };
  };
  /** Venta con o sin costos según el permiso del usuario; en un alta, con `replayed`. */
  async function sendSale(ctx: RouteContext, user: UserRecord, sale: Sale, extra: { replayed?: boolean } = {}, status = 200): Promise<void> {
    const names = await methodNames();
    const body = can(user, 'costs') ? { costsVisible: true, sale: saleDto(sale, names), ...extra } : { costsVisible: false, sale: cashierDto(sale, names), ...extra };
    send(ctx, extra.replayed === undefined ? saleAnyResponseSchema : saleWriteAnyResponseSchema, body, status);
  }

  /** Errores de dominio -> 403, 404, 409, 422 y 503. El resto (DatabaseUnavailableError: 503) sigue al manejador central. */
  async function run(ctx: RouteContext, task: () => Promise<void>, notFound: () => ApiHttpError = saleNotFound): Promise<void> {
    try {
      await task();
    } catch (err) {
      if (err instanceof SaleValidationError) return validationFailed(ctx, err.fields);
      if (err instanceof SaleNotFoundError) throw notFound();
      if (err instanceof SaleForbiddenError) throw new ApiHttpError(403, 'FORBIDDEN_ROLE', err.message);
      if (err instanceof SalePriceChangedError) {
        logger.info('sale_price_changed', { path: ctx.path });
        ctx.status = 409;
        ctx.body = { error: { code: CODES.SALE_PRICE_CHANGED, message: err.message, totalCents: err.totalCents } };
        return;
      }
      if (err instanceof SaleKeyReusedError) {
        logger.warn('sale_key_reused', { folio: err.folio });
        throw new ApiHttpError(409, CODES.IDEMPOTENCY_KEY_REUSED, err.message);
      }
      if (err instanceof SaleAlreadyCancelledError) throw new ApiHttpError(409, CODES.SALE_ALREADY_CANCELLED, err.message);
      if (err instanceof SaleLinkConflictError) {
        ctx.status = 409;
        ctx.body = { error: { code: CODES.SALE_LINK_VERSION_CONFLICT, message: err.message, linkVersion: err.current?.version ?? null } };
        return;
      }
      if (err instanceof CashSessionClosedError) throw new ApiHttpError(409, CASH_ERROR_CODES.CASH_SESSION_CLOSED, err.message);
      if (err instanceof CashClosedDuringSaleError) throw new ApiHttpError(409, CASH_ERROR_CODES.CASH_CLOSED_DURING_SALE, err.message);
      if (err instanceof InventoryBusyError) throw inventoryBusy(ctx, logger);
      throw err;
    }
  }

  /** Cuerpo cerrado de una venta (también por línea y por pago), o null si ya respondió 422. */
  async function saleBody(ctx: RouteContext, allowed: readonly string[]): Promise<Record<string, unknown> | null> {
    const input = await closedBody(ctx, allowed, SALES_BODY_LIMIT);
    if (!input) return null;
    const unknownFields = {
      ...unknownEntryFields(input.lines, 'lines', LINE_FIELDS),
      ...unknownEntryFields(input.payments, 'payments', PAYMENT_FIELDS),
      ...(isRecord(input.tip) ? Object.fromEntries(Object.keys(input.tip).filter((key) => !(TIP_FIELDS as readonly string[]).includes(key)).map((key) => [`tip.${key}`, 'Campo desconocido.'])) : {}),
    };
    if (Object.keys(unknownFields).length > 0) {
      validationFailed(ctx, unknownFields);
      return null;
    }
    return input;
  }

  const unitKeyOf = (ctx: RouteContext): string => {
    const key = ctx.params.clave;
    if (typeof key !== 'string' || key.length === 0 || key.length > 64) throw new ApiHttpError(404, CODES.SALE_UNIT_NOT_FOUND, 'Unidad de venta no encontrada.');
    return key;
  };
  const unitNotFound = () => new ApiHttpError(404, CODES.SALE_UNIT_NOT_FOUND, 'Unidad de venta o enlace no encontrado.');

  return Object.freeze<SalesRoutes>({
    async options(ctx) {
      const auth = await access.sales(ctx, { write: false, permission: 'sell' });
      await run(ctx, async () => {
        const [options, catalog, state] = await Promise.all([sales.options({ business: queryValue(ctx.query.negocio) }, actorOf(auth)), methods.list(), cash.state()]);
        send(ctx, saleOptionsResponseSchema, {
          business: options.business,
          proposedBusiness: options.proposedBusiness,
          today: options.today,
          units: options.units.map((unit) => ({ ...unitDto(unit), variants: unit.variants })),
          paymentMethods: catalog.filter((method) => method.active).map(({ code, name }) => ({ code, name })),
          cash: { open: state.session !== null, staleSince: state.staleSince },
        });
      });
    },

    async preview(ctx) {
      const auth = await access.sales(ctx, { write: true, permission: 'sell' });
      const input = await saleBody(ctx, PREVIEW_FIELDS);
      if (!input) return;
      await run(ctx, async () => {
        const { business, plan } = await sales.preview(input);
        const lines = plan.lines.map((line) => ({
          index: line.index,
          unitKey: line.unit.key,
          productName: line.unit.productName,
          unitLabel: line.unit.label,
          unitPriceCents: line.unit.priceCents,
          quantity: line.quantity,
          amountCents: line.amountCents,
          noDiscountReason: line.noDiscountReason,
        }));
        if (!can(auth.user, 'costs')) {
          send(ctx, salePreviewCashierResponseSchema, { costsVisible: false, business, totalCents: plan.totalCents, noDiscount: plan.noDiscount, lines, tipSuggestions: suggestedTips(plan.totalCents) });
          return;
        }
        send(ctx, salePreviewResponseSchema, {
          costsVisible: true,
          business,
          totalCents: plan.totalCents,
          noDiscount: plan.noDiscount,
          tipSuggestions: suggestedTips(plan.totalCents),
          lines: lines.map((line, index) => ({ ...line, costValue: cost(plan.lines[index]?.costValue ?? null), costIncomplete: plan.lines[index]?.costIncomplete ?? false })),
          outflows: plan.outflows.map((outflow) => ({
            itemId: outflow.itemId,
            name: outflow.name,
            baseUnit: outflow.baseUnit,
            quantity: quantity(outflow.quantity),
            unitCost: cost(outflow.unitCost),
            value: cost(outflow.value),
            balanceAfter: outflow.balanceAfter === null ? null : quantity(outflow.balanceAfter),
            negative: outflow.negative,
          })),
          costTotal: formatDecimal(plan.costTotal, COST_SCALE),
          costIncomplete: plan.costIncomplete,
          missing: plan.missing,
        });
      });
    },

    async create(ctx) {
      const auth = await access.sales(ctx, { write: true, permission: 'sell' });
      const key = idempotencyKey(ctx);
      const input = await saleBody(ctx, SALE_FIELDS);
      if (!input) return;
      const started = Date.now();
      await run(ctx, async () => {
        const { sale, replayed } = await sales.create(input, actorOf(auth), { requestId: key, canManage: can(auth.user, 'manage') });
        logger.info(replayed ? 'sale_replayed' : 'sale_created', { saleId: sale.id, folio: sale.folio, business: sale.business, lines: sale.lines.length, durationMs: Date.now() - started });
        if (!replayed) ctx.set('Location', salesPaths.sale(sale.id));
        await sendSale(ctx, auth.user, sale, { replayed }, replayed ? 200 : 201);
      });
    },

    async list(ctx) {
      const auth = await access.sales(ctx, { write: false, permission: 'read_today' });
      const anyDate = can(auth.user, 'read_all');
      const today = sales.today();
      const date = queryValue(ctx.query.fecha);
      if (!anyDate && date !== undefined && date !== today) throw onlyToday();
      await run(ctx, async () => {
        const [result, names] = await Promise.all([sales.list({ date: anyDate ? date : today, business: queryValue(ctx.query.negocio), status: queryValue(ctx.query.estado), page: queryValue(ctx.query.pagina) }), methodNames()]);
        const summary = (sale: Sale) => ({
          id: sale.id,
          folio: sale.folio,
          business: sale.business,
          status: sale.status,
          soldAt: iso(sale.soldAt),
          businessDate: sale.businessDate,
          totalCents: sale.totalCents,
          noDiscount: sale.noDiscount,
          author: sale.actorName,
          lineCount: sale.lines.length,
          // CA-T2-15: cada venta con sus pagos (D-T2-3), nunca totales por forma de pago.
          payments: paymentsDto(sale, names),
        });
        if (!can(auth.user, 'costs')) {
          send(ctx, saleListCashierResponseSchema, { costsVisible: false, anyDate, date: result.date, today, sales: result.sales.map(summary), page: result.page });
          return;
        }
        send(ctx, saleListResponseSchema, {
          costsVisible: true,
          anyDate,
          date: result.date,
          today,
          sales: result.sales.map((sale) => ({ ...summary(sale), costTotal: formatDecimal(sale.costTotal, COST_SCALE), costIncomplete: sale.costIncomplete })),
          page: result.page,
        });
      });
    },

    async get(ctx) {
      const auth = await access.sales(ctx, { write: false, permission: 'read_today' });
      const id = routeId(ctx, saleNotFound);
      await run(ctx, async () => {
        const sale = await sales.get(id);
        if (!can(auth.user, 'read_all') && sale.businessDate !== sales.today()) throw onlyToday();
        await sendSale(ctx, auth.user, sale);
      });
    },

    async cancel(ctx) {
      const auth = await access.sales(ctx, { write: true, permission: 'manage' });
      const id = routeId(ctx, saleNotFound);
      const input = await closedBody(ctx, ['reason'], SALES_BODY_LIMIT);
      if (!input) return;
      await run(ctx, async () => {
        const sale = await sales.cancel(id, input, actorOf(auth));
        logger.info('sale_cancelled', { saleId: sale.id, folio: sale.folio, business: sale.business });
        await sendSale(ctx, auth.user, sale);
      });
    },

    async pending(ctx) {
      await access.sales(ctx, { write: false, permission: 'manage' });
      await run(ctx, async () => {
        const [result, unlinked] = await Promise.all([sales.pending({ from: queryValue(ctx.query.desde), to: queryValue(ctx.query.hasta), page: queryValue(ctx.query.pagina) }), links.unlinkedUnits()]);
        send(ctx, salePendingResponseSchema, {
          from: result.from,
          to: result.to,
          rows: result.rows.map(({ sale, line }) => ({
            sale: { id: sale.id, folio: sale.folio, business: sale.business, businessDate: sale.businessDate, soldAt: iso(sale.soldAt), author: sale.actorName },
            line: { line: line.line, unitKey: line.unitKey, productName: line.productName, unitLabel: line.unitLabel, quantity: line.quantity, noDiscountReason: line.noDiscountReason, costIncomplete: line.costIncomplete },
          })),
          unlinked: unlinked.map(unitDto),
          page: result.page,
        });
      });
    },

    async links(ctx) {
      await access.sales(ctx, { write: false, permission: 'manage' });
      await run(ctx, async () => {
        const result = await links.listUnits({ business: queryValue(ctx.query.negocio) });
        send(ctx, saleLinkListResponseSchema, {
          business: result.business,
          unlinked: result.unlinked,
          units: result.units.map((entry) => ({ unit: unitDto(entry.unit), link: entry.link ? linkDto(entry.link) : null, item: entry.item ? linkItemDto(entry.item) : null, warning: entry.warning })),
        });
      });
    },

    async linkItems(ctx) {
      await access.sales(ctx, { write: false, permission: 'manage' });
      await run(ctx, async () => send(ctx, saleLinkItemsResponseSchema, { items: (await links.linkableItems()).map(linkItemDto) }));
    },

    async setLink(ctx) {
      const auth = await access.sales(ctx, { write: true, permission: 'manage' });
      const key = unitKeyOf(ctx);
      const input = await closedBody(ctx, ['itemId', 'quantity', 'version'], SALES_BODY_LIMIT);
      if (!input) return;
      await run(
        ctx,
        async () => {
          const link = await links.setLink(key, input, actorOf(auth));
          logger.info('sale_link_saved', { business: link.business, productId: link.productId, version: link.version });
          send(ctx, saleLinkWriteResponseSchema, { link: linkDto(link) });
        },
        unitNotFound,
      );
    },

    async removeLink(ctx) {
      const auth = await access.sales(ctx, { write: true, permission: 'manage' });
      const key = unitKeyOf(ctx);
      await run(
        ctx,
        async () => {
          await links.removeLink(key, { version: queryValue(ctx.query.version) }, actorOf(auth));
          logger.info('sale_link_removed', { path: ctx.path });
          ctx.status = 204;
        },
        unitNotFound,
      );
    },

    async linkHistory(ctx) {
      await access.sales(ctx, { write: false, permission: 'manage' });
      const key = unitKeyOf(ctx);
      await run(
        ctx,
        async () => {
          const { unit, changes } = await links.history(key);
          send(ctx, saleLinkHistoryResponseSchema, {
            unitKey: key,
            unit: unit ? unitDto(unit) : null,
            changes: changes.map((change) => ({
              id: change.id,
              unitLabel: change.unitLabel,
              action: change.action,
              itemBefore: change.itemNameBefore,
              quantityBefore: change.quantityBefore === null ? null : quantity(change.quantityBefore),
              itemAfter: change.itemNameAfter,
              quantityAfter: change.quantityAfter === null ? null : quantity(change.quantityAfter),
              at: iso(change.at),
              author: change.actorName,
            })),
          });
        },
        unitNotFound,
      );
    },
  });
}
