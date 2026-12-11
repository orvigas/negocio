import { IdempotencyRaceError, normalizeAuthor } from '../inventory/index.ts';
import { TabValidationError, TableHasOpenTabError, TableNotFoundError, TableVersionConflictError, type SaleFieldErrors } from './errors.ts';
import { isBlank, readPositiveInt } from './sale-writer.ts';
import type { SalesStore } from './sales-store.ts';
import { TABLE_MAX_ACTIVE, TABLE_NAME_MAX, TABLE_POSITION_MAX, tableNameKey, type DiningTable, type DiningTableChange, type NewDiningTableChange } from './tab-schema.ts';

/**
 * Catálogo de mesas del local (REQ-F-058, RF-58-1): alta, renombre, orden, desactivación y reactivación, con
 * historial. Una mesa nunca se borra. Cada escritura bloquea todas las mesas (DT-58-3): así los nombres únicos sin
 * distinguir mayúsculas y el tope de 50 activas se comprueban sin carreras. El catálogo no toca cuentas: la
 * ocupación (`openTabId`) solo la cambian las cuentas.
 */

export interface TableInput {
  name?: unknown;
  position?: unknown;
  active?: unknown;
  /** Versión que vio el formulario (obligatoria al editar). */
  version?: unknown;
}

export interface TableRepository {
  /** Todas las mesas, por posición; con `activeOnly`, solo las activas. */
  list(options?: { activeOnly?: boolean }): Promise<DiningTable[]>;
  get(id: number): Promise<DiningTable>;
  create(input: TableInput, actor: { id: number; name: string }): Promise<DiningTable>;
  update(id: number, input: TableInput, actor: { id: number; name: string }): Promise<DiningTable>;
  history(id: number): Promise<DiningTableChange[]>;
}

function fail(errors: SaleFieldErrors): void {
  if (Object.keys(errors).length > 0) throw new TabValidationError(errors);
}

function readName(raw: unknown, errors: SaleFieldErrors): string | null {
  if (typeof raw !== 'string' || raw.trim() === '') {
    errors.name = 'Escribe el nombre de la mesa.';
    return null;
  }
  const name = raw.trim().normalize('NFC').replace(/\s+/g, ' ');
  if ([...name].length > TABLE_NAME_MAX) {
    errors.name = `Máximo ${TABLE_NAME_MAX} caracteres.`;
    return null;
  }
  return name;
}

function readActive(raw: unknown, errors: SaleFieldErrors): boolean | null {
  if (raw === true || raw === false) return raw;
  errors.active = 'Debe ser sí o no.';
  return null;
}

const duplicate = (tables: readonly DiningTable[], name: string, exceptId: number | null): boolean => tables.some((table) => table.id !== exceptId && tableNameKey(table.name) === tableNameKey(name));
const DUPLICATE = 'Ya hay una mesa con ese nombre.';
const LIMIT = `Como máximo hay ${TABLE_MAX_ACTIVE} mesas activas: desactiva otra antes.`;

export function createTableRepository({ store, now = () => new Date() }: { store: SalesStore; now?: () => Date }): TableRepository {
  if (!store) throw new TypeError('createTableRepository requiere un store');

  const actorOf = (raw: { id: number; name: string }) => {
    const author = normalizeAuthor(raw);
    if (author.id === null) throw new TypeError('El catálogo de mesas necesita un usuario');
    return { id: author.id, name: author.name };
  };

  return Object.freeze<TableRepository>({
    async list({ activeOnly = false } = {}) {
      const tables = await store.read((reader) => reader.diningTables());
      return activeOnly ? tables.filter((table) => table.active) : tables;
    },

    async get(id) {
      const table = (await store.read((reader) => reader.diningTables())).find((entry) => entry.id === id);
      if (!table) throw new TableNotFoundError();
      return table;
    },

    async create(input, rawActor) {
      const actor = actorOf(rawActor);
      const errors: SaleFieldErrors = {};
      const name = readName(input.name, errors);
      let position: number | null = null;
      if (!isBlank(input.position)) {
        position = readPositiveInt(input.position, TABLE_POSITION_MAX);
        if (position === null) errors.position = `La posición debe ser un entero de 1 a ${TABLE_POSITION_MAX}.`;
      }
      fail(errors);
      try {
        return await store.saleTransaction(async (tx) => {
          const tables = await tx.lockAllTables();
          if (name !== null && duplicate(tables, name, null)) throw new TabValidationError({ name: DUPLICATE });
          if (tables.filter((table) => table.active).length >= TABLE_MAX_ACTIVE) throw new TabValidationError({ name: LIMIT });
          const at = now();
          const saved = await tx.insertTable({
            name: name ?? '',
            position: position ?? Math.min(TABLE_POSITION_MAX, Math.max(0, ...tables.map((table) => table.position)) + 1),
            active: true,
            openTabId: null,
            version: 1,
            updatedAt: at,
            updatedById: actor.id,
            updatedByName: actor.name,
          });
          await tx.addTableChanges([{ tableId: saved.id, action: 'alta', before: null, after: saved.name, at, actorId: actor.id, actorName: actor.name }]);
          return saved;
        });
      } catch (err) {
        // Dos altas a la vez con el catálogo vacío: la clave única del nombre decide.
        if (err instanceof IdempotencyRaceError) throw new TabValidationError({ name: DUPLICATE });
        throw err;
      }
    },

    async update(id, input, rawActor) {
      const actor = actorOf(rawActor);
      const errors: SaleFieldErrors = {};
      const version = readPositiveInt(input.version, Number.MAX_SAFE_INTEGER);
      if (version === null) errors.version = 'Falta la versión: recarga la página.';
      const name = input.name === undefined ? null : readName(input.name, errors);
      let position: number | null = null;
      if (input.position !== undefined) {
        position = readPositiveInt(input.position, TABLE_POSITION_MAX);
        if (position === null) errors.position = `La posición debe ser un entero de 1 a ${TABLE_POSITION_MAX}.`;
      }
      const active = input.active === undefined ? null : readActive(input.active, errors);
      fail(errors);
      try {
        return await store.saleTransaction(async (tx) => {
          const tables = await tx.lockAllTables();
          const current = tables.find((table) => table.id === id);
          if (!current) throw new TableNotFoundError();
          if (current.version !== version) throw new TableVersionConflictError();
          const at = now();
          const changes: NewDiningTableChange[] = [];
          const change = (action: DiningTableChange['action'], before: string, after: string) => changes.push({ tableId: id, action, before, after, at, actorId: actor.id, actorName: actor.name });
          const next: DiningTable = { ...current };
          if (name !== null && name !== current.name) {
            if (duplicate(tables, name, id)) throw new TabValidationError({ name: DUPLICATE });
            next.name = name;
            change('renombre', current.name, name);
          }
          if (position !== null && position !== current.position) {
            next.position = position;
            change('orden', String(current.position), String(position));
          }
          if (active !== null && active !== current.active) {
            if (!active && current.openTabId !== null) throw new TableHasOpenTabError();
            if (active && tables.filter((table) => table.active).length >= TABLE_MAX_ACTIVE) throw new TabValidationError({ active: LIMIT });
            next.active = active;
            change(active ? 'reactivar' : 'desactivar', current.active ? 'activa' : 'inactiva', active ? 'activa' : 'inactiva');
          }
          if (changes.length === 0) return current;
          const saved: DiningTable = { ...next, version: current.version + 1, updatedAt: at, updatedById: actor.id, updatedByName: actor.name };
          await tx.updateTable(saved);
          await tx.addTableChanges(changes);
          return saved;
        });
      } catch (err) {
        if (err instanceof IdempotencyRaceError) throw new TabValidationError({ name: DUPLICATE });
        throw err;
      }
    },

    async history(id) {
      return store.read(async (reader) => {
        if (!(await reader.diningTables()).some((table) => table.id === id)) throw new TableNotFoundError();
        return reader.tableHistory(id);
      });
    },
  });
}
