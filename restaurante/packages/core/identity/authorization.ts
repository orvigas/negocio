import { BUSINESS_IDS, type BusinessId } from '../shared/index.ts';
import type { Role } from './user-schema.ts';

/**
 * Autorización de /admin por rol y por negocio (REQ-F-007, D-2 y R-7):
 * - administrador: todo, incluida la gestión de usuarios;
 * - editor: solo sus negocios asignados;
 * - gerente (REQ-F-049, RF-9): solo el inventario; ningún negocio, ni usuarios, bot ni cotizador;
 * - cocina (REQ-F-052, RF-T4-8 y RN-T4-8): solo el inventario, sin costos, y su operación diaria;
 * - cajero (REQ-F-056, RF-9 y P-3): solo ventas (registrar y consultar las del día), sin costos ni inventario.
 */

export interface Principal {
  role: Role;
  businesses: readonly BusinessId[];
}

export const isAdmin = (user: Pick<Principal, 'role'>): boolean => user.role === 'admin';

/**
 * Permisos del inventario (REQ-F-052, RN-T4-8):
 * - `read`: consultar las pantallas abiertas a su rol (Cocina: existencias, recetas y Por reordenar);
 * - `costs`: ver costos, CPP, valores e importes;
 * - `operate`: registrar lotes, mermas y consumo interno;
 * - `manage`: todo lo demás (catálogo, recetas, proveedores, compras, ajustes, reversiones, conteos y umbrales).
 */
export const INVENTORY_PERMISSIONS = Object.freeze(['read', 'costs', 'operate', 'manage'] as const);
export type InventoryPermission = (typeof INVENTORY_PERMISSIONS)[number];

const PERMISSIONS_BY_ROLE: Readonly<Record<Role, readonly InventoryPermission[]>> = Object.freeze({
  admin: INVENTORY_PERMISSIONS,
  gerente: INVENTORY_PERMISSIONS,
  cocina: Object.freeze(['read', 'operate'] as const),
  editor: Object.freeze([] as const),
  cajero: Object.freeze([] as const),
});

/** ¿El usuario tiene ese permiso del inventario? */
export const hasInventoryPermission = (user: Pick<Principal, 'role'>, permission: InventoryPermission): boolean => PERMISSIONS_BY_ROLE[user.role].includes(permission);

/** Inventario completo (REQ-F-049, PV-1): administradores y gerentes leen y escriben todo. */
export const canManageInventory = (user: Pick<Principal, 'role'>): boolean => hasInventoryPermission(user, 'manage');

/**
 * Permisos de ventas (REQ-F-056, RF-9 y P-3):
 * - `sell`: registrar una venta (con la hora actual);
 * - `read_today`: consultar las ventas del día del negocio (de todos los cajeros);
 * - `read_all`: consultar las ventas de cualquier día;
 * - `costs`: ver el costo de lo vendido;
 * - `manage`: enlaces, anulación, pendientes y captura diferida.
 */
export const SALES_PERMISSIONS = Object.freeze(['sell', 'read_today', 'read_all', 'costs', 'manage'] as const);
export type SalesPermission = (typeof SALES_PERMISSIONS)[number];

const SALES_PERMISSIONS_BY_ROLE: Readonly<Record<Role, readonly SalesPermission[]>> = Object.freeze({
  admin: SALES_PERMISSIONS,
  gerente: SALES_PERMISSIONS,
  cajero: Object.freeze(['sell', 'read_today'] as const),
  editor: Object.freeze([] as const),
  cocina: Object.freeze([] as const),
});

/** ¿El usuario tiene ese permiso de ventas? */
export const hasSalesPermission = (user: Pick<Principal, 'role'>, permission: SalesPermission): boolean => SALES_PERMISSIONS_BY_ROLE[user.role].includes(permission);

/**
 * Permisos de la caja (REQ-F-057, DT-T2-16 y RF-T2-12):
 * - `operate`: estado de la caja, apertura, movimientos de la sesión abierta, corte Z ciego y el resultado del propio Z;
 * - `manage`: corte X, historial y detalle de los Z, «Fuera de corte», catálogo de formas de pago y fondo sugerido.
 */
export const CASH_PERMISSIONS = Object.freeze(['operate', 'manage'] as const);
export type CashPermission = (typeof CASH_PERMISSIONS)[number];

const CASH_PERMISSIONS_BY_ROLE: Readonly<Record<Role, readonly CashPermission[]>> = Object.freeze({
  admin: CASH_PERMISSIONS,
  gerente: CASH_PERMISSIONS,
  cajero: Object.freeze(['operate'] as const),
  editor: Object.freeze([] as const),
  cocina: Object.freeze([] as const),
});

/** ¿El usuario tiene ese permiso de la caja? */
export const hasCashPermission = (user: Pick<Principal, 'role'>, permission: CashPermission): boolean => CASH_PERMISSIONS_BY_ROLE[user.role].includes(permission);

/** Negocios que puede ver y editar, en el orden de BUSINESS_IDS (explícito por rol). */
export function allowedBusinesses(user: Principal): BusinessId[] {
  switch (user.role) {
    case 'admin':
      return [...BUSINESS_IDS];
    case 'editor':
      return BUSINESS_IDS.filter((businessId) => user.businesses.includes(businessId));
    case 'gerente':
    case 'cocina':
    case 'cajero':
      return [];
  }
}

export const canEditBusiness = (user: Principal, businessId: BusinessId): boolean => allowedBusinesses(user).includes(businessId);
