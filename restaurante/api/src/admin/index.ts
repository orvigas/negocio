import type { Freshness } from '@restaurante/contracts';
import type { BotControl, BotProvider } from '@restaurante/core/bot-control';
import type { PageRepository, ProductRepository, ProductView } from '@restaurante/core/catalog';
import type { QuoteCatalogSource } from '@restaurante/core/cotizador';
import type { CountRepository, InventoryCategory, InventoryCount, InventoryItem, InventoryRepository, KardexRepository, RecipeRepository, ReportRepository, SaveRecipeResult, Supplier, SupplierRepository } from '@restaurante/core/inventory';
import {
  createLoginThrottle,
  createSessionStore,
  createUserAuthenticator,
  type PasswordHashParams,
  type UserRepository,
} from '@restaurante/core/identity';
import type { CashRepository, PaymentMethodRepository, SaleLinkRepository, SaleRepository } from '@restaurante/core/sales';
import { silentLogger, type Logger } from '@restaurante/core/shared';

import type { LandingNotifier } from '../notifier.ts';
import { createAccountRoutes, type AccountRoutes } from './account-routes.ts';
import { createAdminAccess } from './access.ts';
import { createBotRoutes, type BotRoutes } from './bot-routes.ts';
import { createCashRoutes, type CashRoutes } from './cash-routes.ts';
import { createIdempotencyStore } from './idempotency.ts';
import { createInventoryCountRoutes, type InventoryCountRoutes } from './inventory-count-routes.ts';
import { createInventoryKardexRoutes, type InventoryKardexRoutes } from './inventory-kardex-routes.ts';
import { createInventoryRecipeRoutes, type InventoryRecipeRoutes } from './inventory-recipe-routes.ts';
import { createInventoryReportRoutes, type InventoryReportRoutes } from './inventory-report-routes.ts';
import { createInventoryRoutes, type InventoryRoutes } from './inventory-routes.ts';
import { createInventorySupplierRoutes, type InventorySupplierRoutes } from './inventory-supplier-routes.ts';
import { createPageRoutes, type PageRoutes } from './page-routes.ts';
import { createProductRoutes, type ProductRoutes } from './product-routes.ts';
import { createQuoteRoutes, type QuoteRoutes } from './quote-routes.ts';
import { createSalesRoutes, type SalesRoutes } from './sales-routes.ts';
import { createSessionRoutes, type SessionRoutes } from './session-routes.ts';
import { createUserRoutes, type UserRoutes } from './user-routes.ts';

/**
 * Composición de la administración de la API (REQ-F-039): sesiones y límite de intentos en memoria
 * (una sola instancia), autenticador de core, repositorio de productos de core y aviso interno. Desde REQ-F-040,
 * también los usuarios (solo administradores) y la cuenta propia, con el repositorio de usuarios.
 * Desde REQ-F-043, el control del bot (solo administradores), con la misma instancia que usa el bot.
 * Desde REQ-F-046, el cotizador de taquizas (solo administradores), con el catálogo de `quotes`.
 * Desde REQ-F-049, el catálogo de inventario (administradores y gerentes), con su repositorio de core.
 * Desde REQ-F-050, las recetas del inventario y su costo teórico (los mismos roles), con el suyo.
 * Desde REQ-F-051, los proveedores, el Kardex y las existencias (los mismos roles), con los suyos.
 * Desde REQ-F-052, los conteos físicos (los mismos roles; Cocina no), con su repositorio.
 * Desde REQ-F-053, los reportes del inventario (solo lectura; los mismos roles, Cocina no), con el suyo.
 * Desde REQ-F-056, las ventas y sus enlaces (Administrador y Gerente; el Cajero vende y consulta el día).
 * Desde REQ-F-057, la caja y su catálogo de formas de pago (Administrador y Gerente; el Cajero solo la opera).
 */
export function createAdminRoutes({
  users,
  products,
  pages,
  notifier,
  botControl,
  botProvider,
  quotes,
  inventory,
  recipes,
  suppliers,
  kardex,
  counts,
  reports,
  sales,
  saleLinks,
  cash,
  paymentMethods,
  timeZone,
  hashParams,
  now = () => new Date(),
  logger = silentLogger,
}: {
  users: UserRepository;
  products: ProductRepository;
  pages: PageRepository;
  notifier: LandingNotifier;
  /** La misma instancia que usa el bot: un cambio le llega sin esperar el refresco. */
  botControl: BotControl;
  /** Proveedor del bot en marcha; null: desactivado. */
  botProvider: BotProvider | null;
  /** Catálogo del cotizador (REQ-F-046). */
  quotes: QuoteCatalogSource;
  /** Catálogo de inventario (REQ-F-049). */
  inventory: InventoryRepository;
  /** Recetas del inventario (REQ-F-050). */
  recipes: RecipeRepository;
  /** Proveedores del inventario (REQ-F-051). */
  suppliers: SupplierRepository;
  /** Kardex, documentos y existencias (REQ-F-051). */
  kardex: KardexRepository;
  /** Conteos físicos (REQ-F-052). */
  counts: CountRepository;
  /** Reportes del inventario (REQ-F-053). */
  reports: ReportRepository;
  /** Ventas (REQ-F-056). */
  sales: SaleRepository;
  /** Enlaces de las unidades de venta (REQ-F-056). */
  saleLinks: SaleLinkRepository;
  /** Caja (REQ-F-057). */
  cash: CashRepository;
  /** Catálogo de formas de pago (REQ-F-057). */
  paymentMethods: PaymentMethodRepository;
  timeZone: string;
  /** Costo de scrypt del hash ficticio y de las contraseñas nuevas (las pruebas lo bajan). */
  hashParams?: PasswordHashParams;
  now?: () => Date;
  logger?: Logger;
}): { session: SessionRoutes; products: ProductRoutes; pages: PageRoutes; users: UserRoutes; account: AccountRoutes; bot: BotRoutes; quotes: QuoteRoutes; inventory: InventoryRoutes; recipes: InventoryRecipeRoutes; suppliers: InventorySupplierRoutes; kardex: InventoryKardexRoutes; counts: InventoryCountRoutes; reports: InventoryReportRoutes; sales: SalesRoutes; cash: CashRoutes } {
  const sessions = createSessionStore({ now });
  const access = createAdminAccess({ sessions, users, logger });
  return {
    session: createSessionRoutes({
      access,
      sessions,
      throttle: createLoginThrottle({ now }),
      users,
      authenticator: createUserAuthenticator({ users, ...(hashParams ? { hashParams } : {}) }),
      logger,
      now,
    }),
    products: createProductRoutes({
      access,
      products,
      notifier,
      idempotency: createIdempotencyStore<{ product: ProductView; freshness: Freshness }>({ now: () => now().getTime() }),
      timeZone,
      logger,
    }),
    pages: createPageRoutes({ access, pages, notifier, logger }),
    users: createUserRoutes({ access, sessions, users, timeZone, ...(hashParams ? { hashParams } : {}), logger }),
    account: createAccountRoutes({ access, sessions, users, ...(hashParams ? { hashParams } : {}), logger }),
    bot: createBotRoutes({ access, botControl, botProvider, timeZone, logger }),
    quotes: createQuoteRoutes({ access, quotes, logger }),
    inventory: createInventoryRoutes({
      access,
      inventory,
      idempotency: {
        items: createIdempotencyStore<InventoryItem>({ now: () => now().getTime() }),
        categories: createIdempotencyStore<InventoryCategory>({ now: () => now().getTime() }),
      },
      timeZone,
      logger,
    }),
    recipes: createInventoryRecipeRoutes({
      access,
      recipes,
      idempotency: createIdempotencyStore<SaveRecipeResult>({ now: () => now().getTime() }),
      timeZone,
      logger,
    }),
    suppliers: createInventorySupplierRoutes({ access, suppliers, idempotency: createIdempotencyStore<Supplier>({ now: () => now().getTime() }), timeZone, logger }),
    kardex: createInventoryKardexRoutes({ access, kardex, timeZone, logger }),
    counts: createInventoryCountRoutes({ access, counts, idempotency: createIdempotencyStore<InventoryCount>({ now: () => now().getTime() }), timeZone, logger }),
    reports: createInventoryReportRoutes({ access, reports, timeZone, logger }),
    sales: createSalesRoutes({ access, sales, links: saleLinks, methods: paymentMethods, cash, timeZone, logger }),
    cash: createCashRoutes({ access, cash, methods: paymentMethods, timeZone, logger }),
  };
}
