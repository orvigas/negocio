import type { BusinessId } from '../shared/index.ts';
import type { SaleUnitKind } from './sale-schema.ts';

/**
 * Mesas y cuentas abiertas (REQ-F-058, E2 Mesas): tipos guardados, listas cerradas y límites (DT-58-1 y DT-58-9).
 * Importes en centavos enteros (RN-58-8). Nada se borra (RN-58-6): las mesas se desactivan, las líneas y los
 * comensales se marcan «quitados» y las cuentas se cancelan.
 */

/** Límites (DT-58-9). Las líneas por comensal y su cantidad son las de una venta (SALE_MAX_LINES, SALE_LINE_MAX_QUANTITY). */
export const TABLE_MAX_ACTIVE = 50;
export const TABLE_NAME_MAX = 20;
export const TABLE_POSITION_MAX = 999;
export const TAB_MAX_DINERS = 20;
export const TAB_DINER_NAME_MAX = 40;
export const TAB_REASON_MAX = 400;

export const TABLE_CHANGE_ACTIONS = Object.freeze(['alta', 'renombre', 'orden', 'desactivar', 'reactivar'] as const);
export type TableChangeAction = (typeof TABLE_CHANGE_ACTIONS)[number];

export const TAB_STATUSES = Object.freeze(['abierta', 'cerrada', 'cancelada'] as const);
export type TabStatus = (typeof TAB_STATUSES)[number];

export const TAB_DINER_STATUSES = Object.freeze(['pendiente', 'cobrado', 'quitado'] as const);
export type TabDinerStatus = (typeof TAB_DINER_STATUSES)[number];

export const TAB_LINE_STATUSES = Object.freeze(['activa', 'quitada'] as const);
export type TabLineStatus = (typeof TAB_LINE_STATUSES)[number];

/** Acciones del historial de la cuenta (RN-58-6). */
export const TAB_EVENT_ACTIONS = Object.freeze([
  'abierta',
  'negocio',
  'comensal_agregado',
  'comensal_renombrado',
  'comensal_quitado',
  'linea_agregada',
  'linea_movida',
  'linea_quitada',
  'mesa_movida',
  'mesa_agregada',
  'mesa_quitada',
  'cobro',
  'cerrada',
  'cancelada',
] as const);
export type TabEventAction = (typeof TAB_EVENT_ACTIONS)[number];

export const TAB_TABLE_ACTIONS = Object.freeze(['mover', 'agregar', 'quitar'] as const);
export type TabTableAction = (typeof TAB_TABLE_ACTIONS)[number];

/** Clave única del nombre de una mesa: sin distinguir mayúsculas (CA-58-1). Cabe en VARCHAR(24). */
export const tableNameKey = (name: string): string => [...name.trim().normalize('NFC').replace(/\s+/g, ' ').toLowerCase()].slice(0, 24).join('');

/** Mesa del local (RF-58-1): la comparten los dos negocios. `openTabId` es su ocupación (DT-58-3). */
export interface DiningTable {
  id: number;
  name: string;
  position: number;
  active: boolean;
  openTabId: number | null;
  version: number;
  updatedAt: Date;
  updatedById: number | null;
  updatedByName: string;
}
export type NewDiningTable = Omit<DiningTable, 'id'>;

export interface DiningTableChange {
  id: number;
  tableId: number;
  action: TableChangeAction;
  before: string | null;
  after: string | null;
  at: Date;
  actorId: number | null;
  actorName: string;
}
export type NewDiningTableChange = Omit<DiningTableChange, 'id'>;

/** Mesa de una cuenta, con su historia: las vigentes tienen `releasedAt` null (RF-58-7). */
export interface TabTable {
  tableId: number;
  /** Nombre actual de la mesa. */
  name: string;
  addedAt: Date;
  addedById: number;
  addedByName: string;
  releasedAt: Date | null;
  releasedById: number | null;
  releasedByName: string | null;
}

export interface TabDiner {
  id: number;
  /** Comensal 1, 2… dentro de la cuenta. */
  position: number;
  name: string | null;
  status: TabDinerStatus;
  /** Versión de sus líneas (DT-58-4). */
  version: number;
  /** Venta del cobro (RN-58-3); null mientras no se cobra. */
  saleId: number | null;
}

/** Línea de la cuenta con el precio congelado al agregarla (D-58-7, RN-58-5). */
export interface TabLine {
  id: number;
  dinerId: number;
  unitKey: string;
  productId: number;
  unitKind: SaleUnitKind;
  productName: string;
  unitLabel: string | null;
  variantItemId: number | null;
  variantName: string | null;
  quantity: number;
  priceCents: number;
  amountCents: number;
  status: TabLineStatus;
  addedAt: Date;
  addedById: number;
  addedByName: string;
  removedAt: Date | null;
  removedById: number | null;
  removedByName: string | null;
  removeReason: string | null;
}
export type NewTabLine = Omit<TabLine, 'id'> & { tabId: number };

/** Cuenta abierta (RF-58-3). Su id es también su número visible, «Cuenta N» (PT-58-2). */
export interface Tab {
  id: number;
  business: BusinessId;
  status: TabStatus;
  /** `AAAA-MM-DD` de la apertura en BUSINESS_TIMEZONE. */
  businessDate: string;
  openedAt: Date;
  openedById: number;
  openedByName: string;
  closedAt: Date | null;
  cancelledAt: Date | null;
  cancelledById: number | null;
  cancelledByName: string | null;
  cancelReason: string | null;
  /** Versión de la estructura: negocio, mesas, comensales y cancelación (DT-58-4). */
  version: number;
  /** `<actorId>:cuenta:<requestId>` de la apertura. */
  idempotencyKey: string;
  requestHash: string;
  /** Todas las mesas que tuvo, por orden de alta. */
  tables: TabTable[];
  /** Por posición, incluidos los quitados. */
  diners: TabDiner[];
  /** Por id, incluidas las quitadas. */
  lines: TabLine[];
}
export type NewTab = Omit<Tab, 'id' | 'tables' | 'diners' | 'lines'>;
export type TabPatch = Partial<Pick<Tab, 'business' | 'status' | 'version' | 'closedAt' | 'cancelledAt' | 'cancelledById' | 'cancelledByName' | 'cancelReason'>>;

export interface TabEvent {
  id: number;
  tabId: number;
  action: TabEventAction;
  lineId: number | null;
  dinerId: number | null;
  fromDinerId: number | null;
  toDinerId: number | null;
  tableId: number | null;
  fromTableId: number | null;
  reason: string | null;
  at: Date;
  actorId: number;
  actorName: string;
}
export type NewTabEvent = Omit<TabEvent, 'id'>;

/** Mesas vigentes de la cuenta, por id ascendente (orden de candado, DT-58-5). */
export const currentTableIds = (tab: Pick<Tab, 'tables'>): number[] =>
  tab.tables
    .filter((entry) => entry.releasedAt === null)
    .map((entry) => entry.tableId)
    .sort((a, b) => a - b);

/** Líneas activas de un comensal, por id. */
export const activeLinesOf = (tab: Pick<Tab, 'lines'>, dinerId: number): TabLine[] => tab.lines.filter((line) => line.dinerId === dinerId && line.status === 'activa');
