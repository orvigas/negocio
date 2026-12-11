import { createHash } from 'node:crypto';

import { IdempotencyRaceError, businessDate, normalizeAuthor } from '../inventory/index.ts';
import { isBusinessId, type BusinessId } from '../shared/index.ts';
import {
  DinerChargedError,
  SaleKeyReusedError,
  SaleValidationError,
  TabChangedError,
  TabForbiddenError,
  TabHasChargedDinersError,
  TabItemNotFoundError,
  TabKeyReusedError,
  TabNotFoundError,
  TabNotOpenError,
  TabValidationError,
  TableInactiveError,
  TableNotFoundError,
  TableOccupiedError,
  type SaleFieldErrors,
} from './errors.ts';
import { SALE_LINE_MAX_QUANTITY, SALE_MAX_LINES, SALE_MAX_TOTAL_CENTS, suggestedTips, type Sale, type SaleUnit } from './sale-schema.ts';
import {
  MENU_UNITS,
  SUBMISSION_ID,
  createSaleWriter,
  isBlank,
  isRecord,
  pesosText,
  proposedBusinessAt,
  readPayments,
  readPositiveInt,
  readText,
  readTip,
  saleLimitError,
  type ParsedLine,
  type ParsedSale,
} from './sale-writer.ts';
import type { SalesStore, SalesStoreTx } from './sales-store.ts';
import {
  TAB_DINER_NAME_MAX,
  TAB_MAX_DINERS,
  TAB_REASON_MAX,
  TAB_TABLE_ACTIONS,
  activeLinesOf,
  currentTableIds,
  type NewTabEvent,
  type NewTabLine,
  type Tab,
  type TabDiner,
  type TabEvent,
  type TabLine,
  type TabTableAction,
} from './tab-schema.ts';

/**
 * Cuentas abiertas y cobro por comensal (REQ-F-058). La cuenta no mueve dinero ni inventario (RN-58-4): solo el
 * cobro de un comensal escribe una venta de T1 y T2, con el mismo escritor que la venta directa (DT-58-2) y las
 * unidades congeladas de sus líneas (D-58-7).
 *
 * Concurrencia (DT-58-3 a DT-58-5): toda escritura corre en `saleTransaction` y bloquea primero la cuenta y después
 * sus mesas por id ascendente; el cobro sigue con la sesión de caja, las existencias y el folio. La apertura, que aún
 * no tiene cuenta, bloquea solo su mesa. Cada escritura lleva la versión que vio la pantalla (de la cuenta o del
 * comensal) y, si cambió, responde TabChangedError sin escribir nada. La apertura y el cobro son idempotentes por
 * su clave de envío.
 *
 * El dominio no conoce los roles: la API decide los permisos y pasa `canManage` (cancelar una cuenta con consumo).
 */

export interface TabActor {
  id: number;
  name: string;
}

export interface TabLineInput {
  unitKey?: unknown;
  quantity?: unknown;
  variantItemId?: unknown;
}

export interface TabChargeInput {
  dinerVersion?: unknown;
  payments?: unknown;
  tip?: unknown;
  tipConfirmed?: unknown;
}

export interface TabChargePreview {
  tab: Tab;
  diner: TabDiner;
  lines: TabLine[];
  totalCents: number;
  tipSuggestions: { percent: number; amountCents: number }[];
}

export interface TabChargeResult {
  sale: Sale;
  replayed: boolean;
  /** La cuenta quedó cerrada (todos sus comensales con consumo están cobrados). */
  tabClosed: boolean;
}

export interface TabRepository {
  open(input: { tableId?: unknown; business?: unknown }, actor: TabActor, options: { requestId: unknown }): Promise<{ tab: Tab; replayed: boolean }>;
  get(id: number): Promise<Tab>;
  history(id: number): Promise<TabEvent[]>;
  setBusiness(id: number, input: { business?: unknown; version?: unknown }, actor: TabActor): Promise<Tab>;
  addDiner(id: number, input: { name?: unknown; version?: unknown }, actor: TabActor): Promise<Tab>;
  renameDiner(id: number, dinerId: number, input: { name?: unknown; version?: unknown }, actor: TabActor): Promise<Tab>;
  removeDiner(id: number, dinerId: number, input: { version?: unknown }, actor: TabActor): Promise<Tab>;
  /** Agrega hasta 30 líneas al comensal con el precio del menú de ese momento (PT-58-3). */
  addLines(id: number, dinerId: number, input: { dinerVersion?: unknown; lines?: unknown }, actor: TabActor): Promise<Tab>;
  moveLine(id: number, lineId: number, input: { toDinerId?: unknown; dinerVersion?: unknown; toDinerVersion?: unknown }, actor: TabActor): Promise<Tab>;
  removeLine(id: number, lineId: number, input: { reason?: unknown; dinerVersion?: unknown }, actor: TabActor): Promise<Tab>;
  /** Mueve la cuenta a otra mesa, le agrega una o le quita una (RF-58-7). */
  changeTables(id: number, input: { action?: unknown; tableId?: unknown; version?: unknown }, actor: TabActor): Promise<Tab>;
  /** «Cancelar cuenta» (PT-58-9): vacía, cualquiera; con consumo, solo con `canManage` y motivo. */
  cancel(id: number, input: { reason?: unknown; version?: unknown }, actor: TabActor, options: { canManage: boolean }): Promise<Tab>;
  /** Total congelado del comensal y propinas sugeridas; no escribe nada. */
  chargePreview(id: number, dinerId: number): Promise<TabChargePreview>;
  /** Cobra al comensal: una venta de T1 y T2 con sus líneas a precio congelado (RF-58-8). */
  charge(id: number, dinerId: number, input: TabChargeInput, actor: TabActor, options: { requestId: unknown }): Promise<TabChargeResult>;
}

function fail(errors: SaleFieldErrors): void {
  if (Object.keys(errors).length > 0) throw new TabValidationError(errors);
}

const canonical = (value: unknown): string => JSON.stringify(value);
const hashOf = (type: string, input: unknown): string => createHash('sha256').update(canonical({ type, input })).digest('hex');

function readVersion(raw: unknown, field: string, errors: SaleFieldErrors): number {
  const version = readPositiveInt(raw, Number.MAX_SAFE_INTEGER);
  if (version === null) errors[field] = 'Falta la versión: recarga la cuenta.';
  return version ?? 0;
}

function readId(raw: unknown, field: string, message: string, errors: SaleFieldErrors): number {
  const id = readPositiveInt(raw, Number.MAX_SAFE_INTEGER);
  if (id === null) errors[field] = message;
  return id ?? 0;
}

function readDinerName(raw: unknown, errors: SaleFieldErrors): string | null {
  const name = readText(raw, TAB_DINER_NAME_MAX, 'name', errors);
  return name === null ? null : name.replace(/\s+/g, ' ');
}

/** Líneas que se agregan (PT-58-3): de 1 a SALE_MAX_LINES, como las de una venta. */
function readLines(raw: unknown, errors: SaleFieldErrors): ParsedLine[] {
  if (!Array.isArray(raw) || raw.length === 0) {
    errors.lines = 'Agrega al menos un producto.';
    return [];
  }
  if (raw.length > SALE_MAX_LINES) {
    errors.lines = `Un comensal lleva como máximo ${SALE_MAX_LINES} líneas.`;
    return [];
  }
  return raw.map((entry: unknown, index): ParsedLine => {
    const line = isRecord(entry) ? (entry as TabLineInput) : {};
    if (!isRecord(entry)) errors[`lines.${index}`] = 'Línea no válida.';
    const unitKey = typeof line.unitKey === 'string' && line.unitKey.length <= 64 ? line.unitKey : '';
    if (unitKey === '' && isRecord(entry)) errors[`lines.${index}.unit`] = 'Elige un producto.';
    const quantity = readPositiveInt(line.quantity, SALE_LINE_MAX_QUANTITY);
    if (quantity === null && isRecord(entry)) errors[`lines.${index}.quantity`] = `La cantidad debe ser un entero de 1 a ${SALE_LINE_MAX_QUANTITY}.`;
    let variantItemId: number | null = null;
    if (!isBlank(line.variantItemId)) {
      variantItemId = readPositiveInt(line.variantItemId, Number.MAX_SAFE_INTEGER);
      if (variantItemId === null) errors[`lines.${index}.variant`] = 'Elige una variante de la lista.';
    }
    return { index, unitKey, quantity: quantity ?? 0, variantItemId };
  });
}

const totalOf = (lines: readonly TabLine[]): number => lines.reduce((sum, line) => sum + line.amountCents, 0);
const TOTAL_LIMIT = `El total del comensal supera el máximo por venta (${pesosText(SALE_MAX_TOTAL_CENTS)}): pásalo a otro comensal.`;

/** Unidad de venta congelada de una línea de la cuenta (D-58-7): el precio y el nombre de cuando se agregó. */
const frozenUnit = (business: BusinessId, line: TabLine): SaleUnit => ({
  key: line.unitKey,
  business,
  productId: line.productId,
  kind: line.unitKind,
  productName: line.productName,
  label: line.unitLabel,
  priceCents: line.priceCents,
  available: true,
});

export function createTabRepository({
  store,
  timeZone,
  now = () => new Date(),
  cashRequired = false,
}: {
  store: SalesStore;
  timeZone: string;
  now?: () => Date;
  /** D-T2-2: el cobro exige la caja abierta (la `api` lo enciende, como en la venta directa). */
  cashRequired?: boolean;
}): TabRepository {
  if (!store) throw new TypeError('createTabRepository requiere un store');
  if (typeof timeZone !== 'string' || timeZone === '') throw new TypeError('createTabRepository requiere la zona horaria del negocio');
  const writer = createSaleWriter({ timeZone, now, cashRequired });

  const actorOf = (raw: TabActor): TabActor => {
    const author = normalizeAuthor(raw);
    if (author.id === null) throw new TypeError('Una cuenta necesita un usuario');
    return { id: author.id, name: author.name };
  };

  async function loadTab(tx: SalesStoreTx, id: number): Promise<Tab> {
    const tab = await tx.tabById(id);
    if (!tab) throw new TabNotFoundError();
    return tab;
  }

  /** Bloquea la cuenta (primer candado, DT-58-5), la lee y exige que siga abierta. */
  async function lockOpenTab(tx: SalesStoreTx, id: number): Promise<Tab> {
    if (!(await tx.lockTab(id))) throw new TabNotFoundError();
    const tab = await loadTab(tx, id);
    if (tab.status !== 'abierta') throw new TabNotOpenError();
    return tab;
  }

  function dinerOf(tab: Tab, dinerId: number): TabDiner {
    const diner = tab.diners.find((entry) => entry.id === dinerId && entry.status !== 'quitado');
    if (!diner) throw new TabItemNotFoundError('Ese comensal no es de esta cuenta.');
    return diner;
  }

  /** Comensal al que se le pueden cambiar líneas: pendiente y con la versión que vio la pantalla. */
  function editableDiner(tab: Tab, dinerId: number, version: number): TabDiner {
    const diner = dinerOf(tab, dinerId);
    if (diner.status === 'cobrado') throw new DinerChargedError();
    if (diner.version !== version) throw new TabChangedError();
    return diner;
  }

  const event = (tab: Tab, action: NewTabEvent['action'], at: Date, actor: TabActor, extra: Partial<NewTabEvent> = {}): NewTabEvent => ({
    tabId: tab.id,
    action,
    lineId: null,
    dinerId: null,
    fromDinerId: null,
    toDinerId: null,
    tableId: null,
    fromTableId: null,
    reason: null,
    at,
    actorId: actor.id,
    actorName: actor.name,
    ...extra,
  });

  /** Libera las mesas vigentes (ya bloqueadas) de la cuenta. */
  async function releaseTables(tx: SalesStoreTx, tab: Tab, tableIds: readonly number[], at: Date, actor: TabActor): Promise<void> {
    for (const tableId of tableIds) {
      await tx.setTableOccupant(tableId, null);
      await tx.releaseTabTable(tab.id, tableId, { releasedAt: at, releasedById: actor.id, releasedByName: actor.name });
    }
  }

  /**
   * Cierre automático (DT-58-6): si hay algún comensal cobrado y ningún comensal pendiente tiene líneas activas, la
   * cuenta se cierra y sus mesas quedan libres. `tab` ya refleja el cambio de la transacción.
   */
  async function closeIfDone(tx: SalesStoreTx, tab: Tab, at: Date, actor: TabActor): Promise<boolean> {
    const charged = tab.diners.some((diner) => diner.status === 'cobrado');
    const pendingWithLines = tab.diners.some((diner) => diner.status === 'pendiente' && activeLinesOf(tab, diner.id).length > 0);
    if (!charged || pendingWithLines) return false;
    const tableIds = currentTableIds(tab);
    await tx.lockTables(tableIds);
    await releaseTables(tx, tab, tableIds, at, actor);
    await tx.updateTab(tab.id, { status: 'cerrada', closedAt: at, version: tab.version + 1 });
    await tx.addTabEvents([event(tab, 'cerrada', at, actor)]);
    return true;
  }

  /** Una edición de la cuenta: bloquea, comprueba, escribe y devuelve la cuenta vigente. */
  async function edit(id: number, rawActor: TabActor, task: (tx: SalesStoreTx, tab: Tab, at: Date, actor: TabActor) => Promise<void>): Promise<Tab> {
    const actor = actorOf(rawActor);
    try {
      return await store.saleTransaction(async (tx) => {
        const tab = await lockOpenTab(tx, id);
        await task(tx, tab, now(), actor);
        return loadTab(tx, id);
      });
    } catch (err) {
      throw saleLimitError(err);
    }
  }

  async function readTab(id: number): Promise<Tab> {
    const tab = await store.read((reader) => reader.tabById(id));
    if (!tab) throw new TabNotFoundError();
    return tab;
  }

  return Object.freeze<TabRepository>({
    async open(input, rawActor, { requestId }) {
      const actor = actorOf(rawActor);
      if (typeof requestId !== 'string' || !SUBMISSION_ID.test(requestId)) throw new TabValidationError({ requestId: 'Falta el identificador del envío: recarga la página e inténtalo de nuevo.' });
      const errors: SaleFieldErrors = {};
      const tableId = readId(input.tableId, 'tableId', 'Elige una mesa.', errors);
      if (!isBlank(input.business) && !isBusinessId(input.business)) errors.business = 'Elige el negocio.';
      fail(errors);
      const chosen = isBusinessId(input.business) ? input.business : null;
      const key = `${actor.id}:cuenta:${requestId}`;
      const hash = hashOf('cuenta', { tableId, business: chosen });
      const replayOf = (tab: Tab) => {
        if (tab.requestHash !== hash) throw new TabKeyReusedError();
        return { tab, replayed: true };
      };
      try {
        return await store.saleTransaction(async (tx) => {
          const existing = await tx.tabByIdempotencyKey(key);
          if (existing) return replayOf(existing);
          const [table] = await tx.lockTables([tableId]);
          // Un doble envío espera el candado de la mesa: al seguir, ve la cuenta del primero (READ COMMITTED).
          const raced = await tx.tabByIdempotencyKey(key);
          if (raced) return replayOf(raced);
          if (!table) throw new TableNotFoundError();
          if (!table.active) throw new TableInactiveError(table.name);
          if (table.openTabId !== null) throw new TableOccupiedError(table.name);
          const at = now();
          const business = chosen ?? proposedBusinessAt(at, timeZone, await tx.lastBusinessOf(actor.id));
          const tabId = await tx.insertTab({
            business,
            status: 'abierta',
            businessDate: businessDate(at, timeZone),
            openedAt: at,
            openedById: actor.id,
            openedByName: actor.name,
            closedAt: null,
            cancelledAt: null,
            cancelledById: null,
            cancelledByName: null,
            cancelReason: null,
            version: 1,
            idempotencyKey: key,
            requestHash: hash,
          });
          await tx.addTabTable(tabId, { tableId, addedAt: at, addedById: actor.id, addedByName: actor.name });
          await tx.setTableOccupant(tableId, tabId);
          const dinerId = await tx.insertDiner(tabId, { position: 1, name: null, status: 'pendiente', version: 1, saleId: null });
          const tab = await loadTab(tx, tabId);
          await tx.addTabEvents([event(tab, 'abierta', at, actor, { tableId, dinerId })]);
          return { tab, replayed: false };
        });
      } catch (err) {
        if (err instanceof IdempotencyRaceError) {
          const existing = await store.read((reader) => reader.tabByIdempotencyKey(key));
          if (existing) return replayOf(existing);
        }
        throw err;
      }
    },

    get: readTab,

    async history(id) {
      return store.read(async (reader) => {
        if (!(await reader.tabById(id))) throw new TabNotFoundError();
        return reader.tabEvents(id);
      });
    },

    async setBusiness(id, input, actor) {
      const errors: SaleFieldErrors = {};
      const version = readVersion(input.version, 'version', errors);
      if (!isBusinessId(input.business)) errors.business = 'Elige el negocio.';
      fail(errors);
      const business = input.business as BusinessId;
      return edit(id, actor, async (tx, tab, at, who) => {
        if (tab.version !== version) throw new TabChangedError();
        if (tab.business === business) return;
        if (tab.lines.some((line) => line.status === 'activa')) throw new TabValidationError({ business: 'El negocio solo se cambia mientras la cuenta no tiene productos.' });
        await tx.updateTab(id, { business, version: tab.version + 1 });
        await tx.addTabEvents([event(tab, 'negocio', at, who)]);
      });
    },

    async addDiner(id, input, actor) {
      const errors: SaleFieldErrors = {};
      const version = readVersion(input.version, 'version', errors);
      const name = readDinerName(input.name, errors);
      fail(errors);
      return edit(id, actor, async (tx, tab, at, who) => {
        if (tab.version !== version) throw new TabChangedError();
        if (tab.diners.filter((diner) => diner.status !== 'quitado').length >= TAB_MAX_DINERS) throw new TabValidationError({ diners: `Una cuenta lleva como máximo ${TAB_MAX_DINERS} comensales.` });
        const position = Math.max(0, ...tab.diners.map((diner) => diner.position)) + 1;
        const dinerId = await tx.insertDiner(id, { position, name, status: 'pendiente', version: 1, saleId: null });
        await tx.updateTab(id, { version: tab.version + 1 });
        await tx.addTabEvents([event(tab, 'comensal_agregado', at, who, { dinerId })]);
      });
    },

    async renameDiner(id, dinerId, input, actor) {
      const errors: SaleFieldErrors = {};
      const version = readVersion(input.version, 'version', errors);
      const name = readDinerName(input.name, errors);
      fail(errors);
      return edit(id, actor, async (tx, tab, at, who) => {
        if (tab.version !== version) throw new TabChangedError();
        const diner = dinerOf(tab, dinerId);
        if (diner.name === name) return;
        await tx.updateDiner(dinerId, { name });
        await tx.updateTab(id, { version: tab.version + 1 });
        await tx.addTabEvents([event(tab, 'comensal_renombrado', at, who, { dinerId })]);
      });
    },

    async removeDiner(id, dinerId, input, actor) {
      const errors: SaleFieldErrors = {};
      const version = readVersion(input.version, 'version', errors);
      fail(errors);
      return edit(id, actor, async (tx, tab, at, who) => {
        if (tab.version !== version) throw new TabChangedError();
        const diner = dinerOf(tab, dinerId);
        if (diner.status === 'cobrado') throw new DinerChargedError();
        if (activeLinesOf(tab, dinerId).length > 0) throw new TabValidationError({ diner: 'El comensal tiene productos: muévelos o quítalos antes.' });
        if (tab.diners.filter((entry) => entry.status !== 'quitado').length <= 1) throw new TabValidationError({ diner: 'La cuenta necesita al menos un comensal.' });
        // PT-58-6: se marca «quitado»; no se borra.
        await tx.updateDiner(dinerId, { status: 'quitado', version: diner.version + 1 });
        await tx.updateTab(id, { version: tab.version + 1 });
        await tx.addTabEvents([event(tab, 'comensal_quitado', at, who, { dinerId })]);
        const after: Tab = { ...tab, version: tab.version + 1, diners: tab.diners.map((entry) => (entry.id === dinerId ? { ...entry, status: 'quitado' } : entry)) };
        await closeIfDone(tx, after, at, who);
      });
    },

    async addLines(id, dinerId, input, actor) {
      const errors: SaleFieldErrors = {};
      const dinerVersion = readVersion(input.dinerVersion, 'dinerVersion', errors);
      const lines = readLines(input.lines, errors);
      fail(errors);
      return edit(id, actor, async (tx, tab, at, who) => {
        const diner = editableDiner(tab, dinerId, dinerVersion);
        const current = activeLinesOf(tab, dinerId);
        if (current.length + lines.length > SALE_MAX_LINES) throw new TabValidationError({ lines: `Un comensal lleva como máximo ${SALE_MAX_LINES} líneas: tiene ${current.length}.` });
        // El precio de hoy del menú del negocio de la cuenta, con la validación de la venta (unidad y variante, DA-3).
        const parsed: ParsedSale = { business: tab.business, lines, payments: [], expectedTotalCents: null, soldAt: null, lateNote: null, tipCents: 0, tipMethod: null, tipConfirmed: false };
        const plan = await writer.planOn(tx, parsed, null, MENU_UNITS);
        if (totalOf(current) + plan.totalCents > SALE_MAX_TOTAL_CENTS) throw new TabValidationError({ lines: TOTAL_LIMIT });
        const variantIds = [...new Set(plan.lines.flatMap((line) => (line.variantItemId === null ? [] : [line.variantItemId])))];
        const variantNames = new Map((await tx.itemsByIds(variantIds)).map((item) => [item.id, item.name]));
        const rows: NewTabLine[] = plan.lines.map((line) => ({
          tabId: id,
          dinerId,
          unitKey: line.unit.key,
          productId: line.unit.productId,
          unitKind: line.unit.kind,
          productName: line.unit.productName,
          unitLabel: line.unit.label,
          variantItemId: line.variantItemId,
          variantName: line.variantItemId === null ? null : (variantNames.get(line.variantItemId) ?? null),
          quantity: line.quantity,
          priceCents: line.unit.priceCents,
          amountCents: line.amountCents,
          status: 'activa',
          addedAt: at,
          addedById: who.id,
          addedByName: who.name,
          removedAt: null,
          removedById: null,
          removedByName: null,
          removeReason: null,
        }));
        const lineIds = await tx.insertTabLines(rows);
        await tx.updateDiner(dinerId, { version: diner.version + 1 });
        await tx.addTabEvents(lineIds.map((lineId) => event(tab, 'linea_agregada', at, who, { lineId, dinerId })));
      });
    },

    async moveLine(id, lineId, input, actor) {
      const errors: SaleFieldErrors = {};
      const toDinerId = readId(input.toDinerId, 'toDinerId', 'Elige el comensal.', errors);
      const fromVersion = readVersion(input.dinerVersion, 'dinerVersion', errors);
      const toVersion = readVersion(input.toDinerVersion, 'toDinerVersion', errors);
      fail(errors);
      return edit(id, actor, async (tx, tab, at, who) => {
        const line = tab.lines.find((entry) => entry.id === lineId && entry.status === 'activa');
        if (!line) throw new TabItemNotFoundError('Esa línea no está en la cuenta.');
        const from = editableDiner(tab, line.dinerId, fromVersion);
        if (toDinerId === from.id) throw new TabValidationError({ toDinerId: 'La línea ya es de ese comensal.' });
        const to = editableDiner(tab, toDinerId, toVersion);
        const target = activeLinesOf(tab, to.id);
        if (target.length >= SALE_MAX_LINES) throw new TabValidationError({ toDinerId: `Ese comensal ya tiene ${SALE_MAX_LINES} líneas.` });
        if (totalOf(target) + line.amountCents > SALE_MAX_TOTAL_CENTS) throw new TabValidationError({ toDinerId: TOTAL_LIMIT });
        await tx.updateTabLine(lineId, { dinerId: to.id });
        await tx.updateDiner(from.id, { version: from.version + 1 });
        await tx.updateDiner(to.id, { version: to.version + 1 });
        await tx.addTabEvents([event(tab, 'linea_movida', at, who, { lineId, fromDinerId: from.id, toDinerId: to.id })]);
      });
    },

    async removeLine(id, lineId, input, actor) {
      const errors: SaleFieldErrors = {};
      const dinerVersion = readVersion(input.dinerVersion, 'dinerVersion', errors);
      const reason = readText(input.reason, TAB_REASON_MAX, 'reason', errors);
      if (reason === null && !errors.reason) errors.reason = 'Escribe por qué se quita la línea.';
      fail(errors);
      return edit(id, actor, async (tx, tab, at, who) => {
        const line = tab.lines.find((entry) => entry.id === lineId && entry.status === 'activa');
        if (!line) throw new TabItemNotFoundError('Esa línea no está en la cuenta.');
        const diner = editableDiner(tab, line.dinerId, dinerVersion);
        // RN-58-6: la línea no se borra; queda «Quitada» con autor, hora y motivo.
        await tx.updateTabLine(lineId, { status: 'quitada', removedAt: at, removedById: who.id, removedByName: who.name, removeReason: reason });
        await tx.updateDiner(diner.id, { version: diner.version + 1 });
        await tx.addTabEvents([event(tab, 'linea_quitada', at, who, { lineId, dinerId: diner.id, reason })]);
        const after: Tab = { ...tab, lines: tab.lines.map((entry) => (entry.id === lineId ? { ...entry, status: 'quitada' } : entry)) };
        await closeIfDone(tx, after, at, who);
      });
    },

    async changeTables(id, input, actor) {
      const errors: SaleFieldErrors = {};
      const version = readVersion(input.version, 'version', errors);
      const tableId = readId(input.tableId, 'tableId', 'Elige una mesa.', errors);
      if (!(TAB_TABLE_ACTIONS as readonly unknown[]).includes(input.action)) errors.action = 'Elige mover, agregar o quitar.';
      fail(errors);
      const action = input.action as TabTableAction;
      return edit(id, actor, async (tx, tab, at, who) => {
        if (tab.version !== version) throw new TabChangedError();
        const current = currentTableIds(tab);
        if (action === 'quitar') {
          if (!current.includes(tableId)) throw new TabValidationError({ tableId: 'Esa mesa no es de esta cuenta.' });
          if (current.length <= 1) throw new TabValidationError({ tableId: 'La cuenta necesita al menos una mesa: muévela a otra en lugar de quitarla.' });
          await tx.lockTables([tableId]);
          await releaseTables(tx, tab, [tableId], at, who);
          await tx.updateTab(id, { version: tab.version + 1 });
          await tx.addTabEvents([event(tab, 'mesa_quitada', at, who, { tableId })]);
          return;
        }
        if (current.includes(tableId)) throw new TabValidationError({ tableId: 'Esa mesa ya es de esta cuenta.' });
        // DT-58-5: las mesas que intervienen, juntas y por id ascendente, después de la cuenta.
        const locked = await tx.lockTables([...current, tableId].sort((a, b) => a - b));
        const target = locked.find((table) => table.id === tableId);
        if (!target) throw new TableNotFoundError();
        if (!target.active) throw new TableInactiveError(target.name);
        if (target.openTabId !== null) throw new TableOccupiedError(target.name);
        await tx.setTableOccupant(tableId, id);
        await tx.addTabTable(id, { tableId, addedAt: at, addedById: who.id, addedByName: who.name });
        if (action === 'mover') {
          await releaseTables(tx, tab, current, at, who);
          await tx.addTabEvents(current.map((fromTableId) => event(tab, 'mesa_movida', at, who, { tableId, fromTableId })));
        } else {
          await tx.addTabEvents([event(tab, 'mesa_agregada', at, who, { tableId })]);
        }
        await tx.updateTab(id, { version: tab.version + 1 });
      });
    },

    async cancel(id, input, actor, { canManage }) {
      const errors: SaleFieldErrors = {};
      const version = readVersion(input.version, 'version', errors);
      const reason = readText(input.reason, TAB_REASON_MAX, 'reason', errors);
      fail(errors);
      return edit(id, actor, async (tx, tab, at, who) => {
        if (tab.version !== version) throw new TabChangedError();
        if (tab.diners.some((diner) => diner.status === 'cobrado')) throw new TabHasChargedDinersError();
        if (tab.lines.some((line) => line.status === 'activa')) {
          // RF-58-6 y DT-58-8: con consumo, solo quien gestiona y con motivo.
          if (!canManage) throw new TabForbiddenError('Solo el Gerente o el Administrador cancelan una cuenta con consumo.');
          if (reason === null) throw new TabValidationError({ reason: 'Escribe por qué se cancela la cuenta.' });
        }
        const tableIds = currentTableIds(tab);
        await tx.lockTables(tableIds);
        await releaseTables(tx, tab, tableIds, at, who);
        await tx.updateTab(id, { status: 'cancelada', cancelledAt: at, cancelledById: who.id, cancelledByName: who.name, cancelReason: reason, version: tab.version + 1 });
        await tx.addTabEvents([event(tab, 'cancelada', at, who, { reason })]);
      });
    },

    async chargePreview(id, dinerId) {
      const tab = await readTab(id);
      if (tab.status !== 'abierta') throw new TabNotOpenError();
      const diner = dinerOf(tab, dinerId);
      if (diner.status === 'cobrado') throw new DinerChargedError();
      const lines = activeLinesOf(tab, dinerId);
      if (lines.length === 0) throw new TabValidationError({ diner: 'Este comensal no tiene productos que cobrar.' });
      const totalCents = totalOf(lines);
      return { tab, diner, lines, totalCents, tipSuggestions: suggestedTips(totalCents) };
    },

    async charge(id, dinerId, input, rawActor, { requestId }) {
      const actor = actorOf(rawActor);
      if (typeof requestId !== 'string' || !SUBMISSION_ID.test(requestId)) throw new SaleValidationError({ requestId: 'Falta el identificador del envío: recarga la página e inténtalo de nuevo.' });
      const errors: SaleFieldErrors = {};
      const dinerVersion = readVersion(input.dinerVersion, 'dinerVersion', errors);
      const payments = readPayments(input.payments, errors);
      const tip = readTip(input, errors);
      if (Object.keys(errors).length > 0) throw new SaleValidationError(errors);
      // DT-58-2: la clave de envío de T1; la huella identifica la cuenta, el comensal y lo que vio la pantalla.
      const key = `${actor.id}:venta:${requestId}`;
      const hash = hashOf('cobro', { tabId: id, dinerId, dinerVersion, payments, ...tip });
      const replayOf = async (sale: Sale, reader: { tabById(id: number): Promise<Tab | null> }): Promise<TabChargeResult> => {
        if (sale.requestHash !== hash) throw new SaleKeyReusedError(sale.folio);
        return { sale, replayed: true, tabClosed: (await reader.tabById(id))?.status === 'cerrada' };
      };
      try {
        return await store.saleTransaction(async (tx): Promise<TabChargeResult> => {
          const existing = await tx.saleByIdempotencyKey(key);
          if (existing) return replayOf(existing, tx);
          if (!(await tx.lockTab(id))) throw new TabNotFoundError();
          // Un doble envío espera el candado de la cuenta: al seguir, ve la venta del primero (READ COMMITTED).
          const raced = await tx.saleByIdempotencyKey(key);
          if (raced) return replayOf(raced, tx);
          const tab = await loadTab(tx, id);
          if (tab.status !== 'abierta') throw new TabNotOpenError();
          const diner = editableDiner(tab, dinerId, dinerVersion);
          const lines = activeLinesOf(tab, dinerId);
          if (lines.length === 0) throw new TabValidationError({ diner: 'Este comensal no tiene productos que cobrar.' });
          const willClose = !tab.diners.some((other) => other.id !== dinerId && other.status === 'pendiente' && activeLinesOf(tab, other.id).length > 0);
          const tableIds = currentTableIds(tab);
          // DT-58-5: cuenta → mesas → (formas de pago, sesión, existencias y folio en writeSaleIn). Las mesas se
          // bloquean siempre: `sale_table` las referencia, y su llave foránea no debe pedir un candado después del folio.
          await tx.lockTables(tableIds);
          const parsed: ParsedSale = {
            business: tab.business,
            lines: lines.map((line) => ({ index: line.id, unitKey: line.unitKey, quantity: line.quantity, variantItemId: line.variantItemId })),
            payments,
            expectedTotalCents: null,
            // PC-58-5: el cobro de un comensal no admite captura diferida.
            soldAt: null,
            lateNote: null,
            ...tip,
          };
          const units = new Map(lines.map((line) => [line.id, frozenUnit(tab.business, line)]));
          const sale = await writer.writeSaleIn(tx, { parsed, key, hash, author: actor, actorId: actor.id, source: { kind: 'cuenta', units }, tab: { tabId: id, dinerId, tableIds } });
          const at = sale.recordedAt;
          await tx.updateDiner(dinerId, { status: 'cobrado', saleId: sale.id, version: diner.version + 1 });
          await tx.addTabEvents([event(tab, 'cobro', at, actor, { dinerId })]);
          let tabClosed = false;
          if (willClose) {
            await releaseTables(tx, tab, tableIds, at, actor);
            await tx.updateTab(id, { status: 'cerrada', closedAt: at, version: tab.version + 1 });
            await tx.addTabEvents([event(tab, 'cerrada', at, actor)]);
            tabClosed = true;
          }
          return { sale, replayed: false, tabClosed };
        });
      } catch (err) {
        if (err instanceof IdempotencyRaceError) {
          const replay = await store.read(async (reader) => {
            const existing = await reader.saleByIdempotencyKey(key);
            return existing ? replayOf(existing, reader) : null;
          });
          if (replay) return replay;
        }
        throw saleLimitError(err);
      }
    },
  });
}
