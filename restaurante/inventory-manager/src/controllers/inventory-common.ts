import { randomBytes } from 'node:crypto';

import { INVENTORY_MANAGER_ROLES, INVENTORY_ROLES, type AdminApiClient, type AdminApiError, type AdminApiResult } from '@restaurante/contracts';

import type { InventoryConfig } from '../config.ts';
import { clearSessionId } from '../session.ts';
import type { HeaderSection, PageContext, Views } from '../views/index.ts';
import { CATEGORIES_PATH, ITEMS_PATH } from '../views/inventory.ts';
import { DOCUMENTS_PATH, REORDER_PATH, STOCK_PATH, SUPPLIERS_PATH } from '../views/inventory-kardex.ts';
import { COUNTS_PATH } from '../views/inventory-counts.ts';
import { RECIPES_PATH } from '../views/inventory-recipes.ts';
import { REPORTS_PATH } from '../views/inventory-reports.ts';
import type { ControllerKit, Ctx, Session } from './common.ts';

/**
 * Piezas comunes de las pantallas del inventario (REQ-F-049 y REQ-F-050): sesión con rol administrador
 * o gerente (Cocina, REQ-F-052, solo en las pantallas de consulta abiertas a su rol), aviso de reposición
 * de la cabecera, respuestas de la API que no son de dominio (401, 403, 404 y 503) y textos compartidos.
 */

export const FORBIDDEN = 'No tienes permiso para gestionar el inventario.';
export const UNAVAILABLE = { tone: 'error' as const, title: 'Servicio no disponible.', paragraphs: ['No se pudo conectar con el sistema: no se guardó nada. Lo que escribiste sigue en el formulario; inténtalo de nuevo en unos minutos.'] };

export const queryText = (value: unknown): string => (typeof value === 'string' ? value : '');
export const newRequestId = (): string => randomBytes(18).toString('base64url');

type HttpFailure = { ok: false; kind: 'http'; status: number; error: AdminApiError };
export const httpFailure = (result: AdminApiResult<unknown>, status: number): result is HttpFailure => !result.ok && result.kind === 'http' && result.status === status;

/** Sección del inventario -> enlace de vuelta de los avisos. */
const BACK: Readonly<Partial<Record<HeaderSection, { backHref: string; backLabel: string }>>> = Object.freeze({
  inventory: { backHref: ITEMS_PATH, backLabel: 'Volver a artículos' },
  'inventory-categories': { backHref: CATEGORIES_PATH, backLabel: 'Volver a categorías' },
  'inventory-recipes': { backHref: RECIPES_PATH, backLabel: 'Volver a recetas' },
  'inventory-stock': { backHref: STOCK_PATH, backLabel: 'Volver a existencias' },
  'inventory-reorder': { backHref: REORDER_PATH, backLabel: 'Volver a Por reordenar' },
  'inventory-documents': { backHref: DOCUMENTS_PATH, backLabel: 'Volver a documentos' },
  'inventory-suppliers': { backHref: SUPPLIERS_PATH, backLabel: 'Volver a proveedores' },
  'inventory-counts': { backHref: COUNTS_PATH, backLabel: 'Volver a conteos' },
  'inventory-reports': { backHref: REPORTS_PATH, backLabel: 'Volver a reportes' },
});
const backOf = (section: HeaderSection) => BACK[section] ?? { backHref: ITEMS_PATH, backLabel: 'Volver a artículos' };

/** Vuelta tras el acceso: la pantalla actual con su query en un GET; en un POST, la del formulario. */
const backTo = (ctx: Ctx, returnTo: string): string => (ctx.method === 'GET' ? (ctx.querystring === '' ? ctx.path : `${ctx.path}?${ctx.querystring}`) : returnTo);

export function createInventoryAccess({ config, api, kit, views }: { config: InventoryConfig; api: AdminApiClient; kit: ControllerKit; views: Views }) {
  const notFound = (ctx: Ctx, context?: PageContext, section: HeaderSection = 'inventory') => kit.notFound(ctx, { context, section, ...backOf(section) });

  /**
   * Aviso de reposición de la cabecera (REQ-F-052, RF-T4-6): solo al pintar una pantalla (GET). Si la API
   * no responde, la página sale sin el aviso; nunca falla por él.
   */
  async function withReorderAlert(ctx: Ctx, auth: Session): Promise<Session> {
    if (ctx.method !== 'GET') return auth;
    const summary = await api.reorderSummary(kit.credentials(auth));
    return summary.ok ? { ...auth, reorderAlert: summary.data } : auth;
  }

  async function sessionFor(ctx: Ctx, returnTo: string, roles: readonly string[], onUnavailable?: () => boolean): Promise<Session | null> {
    const auth = await kit.session(ctx, backTo(ctx, returnTo), onUnavailable);
    if (!auth) return null;
    if (!roles.includes(auth.user.role)) {
      kit.forbidden(ctx, auth, FORBIDDEN);
      return null;
    }
    return withReorderAlert(ctx, auth);
  }

  /**
   * Sesión y rol administrador o gerente (RF-9 de REQ-F-049). null si ya respondió. Sin sesión, una
   * pantalla (GET) vuelve a sí misma con su query tras el acceso (OBS-12 a de REQ-F-050); un envío
   * (POST) vuelve a `returnTo`, la pantalla del formulario. Cocina recibe 403 (REQ-F-052, CA-18).
   */
  const inventorySession = (ctx: Ctx, returnTo: string, onUnavailable?: () => boolean): Promise<Session | null> => sessionFor(ctx, returnTo, INVENTORY_MANAGER_ROLES, onUnavailable);

  /**
   * Pantallas abiertas también a Cocina (REQ-F-052, DT-T4-2): existencias, Por reordenar, recetas, los
   * documentos de T4 (la API los filtra) y sus formularios (lote, merma y consumo interno).
   */
  const readSession = (ctx: Ctx, returnTo: string, onUnavailable?: () => boolean): Promise<Session | null> => sessionFor(ctx, returnTo, INVENTORY_ROLES, onUnavailable);

  /** Respuestas de la API que no son de dominio: 401 -> acceso, 403, 404 y el resto -> 503. */
  function apiFailure(ctx: Ctx, result: AdminApiResult<unknown>, auth: Session, returnTo: string, section: HeaderSection = 'inventory'): void {
    if (!result.ok && result.kind === 'http') {
      if (result.status === 401) {
        clearSessionId(ctx, config.isProduction);
        return kit.toLogin(ctx, backTo(ctx, returnTo));
      }
      if (result.status === 403 && result.error.code === 'FORBIDDEN_ROLE') return kit.forbidden(ctx, auth, FORBIDDEN);
      if (result.status === 403) {
        return kit.send(ctx, 403, views.message({ title: 'Petición no válida', notice: { tone: 'error', title: result.error.message }, context: auth, section, backHref: backOf(section).backHref, backLabel: 'Volver' }));
      }
      if (result.status === 404) return notFound(ctx, auth, section);
    }
    return kit.unavailable(ctx, kit.failureReason(result), auth, undefined, section);
  }

  return Object.freeze({ notFound, inventorySession, readSession, apiFailure });
}
