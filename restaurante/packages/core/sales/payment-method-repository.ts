import { normalizeAuthor } from '../inventory/index.ts';
import {
  CASH_METHOD,
  PAYMENT_METHOD_MAX_ACTIVE,
  PAYMENT_METHOD_NAME_MAX,
  isCountMode,
  paymentMethodNameKey,
  type CountMode,
  type PaymentMethodChange,
  type PaymentMethodRecord,
} from './cash-schema.ts';
import { CashValidationError, CashVersionConflictError, PaymentMethodNotFoundError, PaymentMethodProtectedError, type SaleFieldErrors } from './errors.ts';
import type { SalesStore, SalesStoreTx } from './sales-store.ts';

/**
 * Catálogo de formas de pago (REQ-F-057, RF-T2-1, D-T2-7, PT-5 y DT-T2-1): alta, renombre, cambio de modo y
 * activación, con historial (quién, cuándo, antes y después) y versión. Ninguna forma se borra.
 *
 * - El código se genera una vez a partir del nombre y no cambia (los pagos lo guardan).
 * - Nombre de 1 a 40 caracteres, único sin distinguir mayúsculas.
 * - Solo Efectivo cuenta por denominaciones; no se desactiva ni cambia de modo (RN-T2-5). Las demás formas
 *   cambian entre «importe» y «sin conteo».
 * - Como mucho PAYMENT_METHOD_MAX_ACTIVE formas activas.
 * Las escrituras bloquean todo el catálogo (es pequeño y casi no cambia); las ventas lo leen sin esperar.
 */

export interface PaymentMethodActor {
  id: number;
  name: string;
}

export interface PaymentMethodInput {
  name?: unknown;
  countMode?: unknown;
}

export interface PaymentMethodUpdateInput extends PaymentMethodInput {
  active?: unknown;
  version?: unknown;
}

export interface PaymentMethodRepository {
  list(): Promise<PaymentMethodRecord[]>;
  history(code: string): Promise<PaymentMethodChange[]>;
  create(input: PaymentMethodInput, actor: PaymentMethodActor): Promise<PaymentMethodRecord>;
  update(code: string, input: PaymentMethodUpdateInput, actor: PaymentMethodActor): Promise<PaymentMethodRecord>;
}

const SELECTABLE_MODES: readonly CountMode[] = Object.freeze(['importe', 'sin_conteo']);
const isBlank = (raw: unknown): boolean => raw === undefined || raw === null || (typeof raw === 'string' && raw.trim() === '');

function readName(raw: unknown, errors: SaleFieldErrors): string | null {
  if (typeof raw !== 'string' || raw.trim() === '') {
    errors.name = 'Escribe el nombre de la forma de pago.';
    return null;
  }
  const name = raw.trim().normalize('NFC');
  if ([...name].length > PAYMENT_METHOD_NAME_MAX) {
    errors.name = `Máximo ${PAYMENT_METHOD_NAME_MAX} caracteres.`;
    return null;
  }
  // DEF-002: como los nombres del inventario, sin caracteres de control (C0, DEL y C1).
  // eslint-disable-next-line no-control-regex -- se buscan justamente los caracteres de control.
  if (/[\u0000-\u001f\u007f-\u009f]/.test(name)) {
    errors.name = 'No puede tener caracteres de control.';
    return null;
  }
  return name;
}

function readMode(raw: unknown, errors: SaleFieldErrors): CountMode | null {
  if (!isCountMode(raw) || !SELECTABLE_MODES.includes(raw)) {
    errors.countMode = 'Elige «Por importe» o «Sin conteo».';
    return null;
  }
  return raw;
}

/** Código a partir del nombre: minúsculas ASCII, dígitos y guiones, hasta 16, con sufijo si ya existe. */
export function paymentMethodCodeFor(name: string, taken: ReadonlySet<string>): string {
  const base =
    name
      .normalize('NFD')
      .replace(/\p{Mn}/gu, '')
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '')
      .slice(0, 16)
      .replace(/-+$/, '') || 'forma';
  if (!taken.has(base)) return base;
  for (let suffix = 2; ; suffix += 1) {
    const tail = `-${suffix}`;
    const code = `${base.slice(0, 16 - tail.length).replace(/-+$/, '')}${tail}`;
    if (!taken.has(code)) return code;
  }
}

function fail(errors: SaleFieldErrors): void {
  if (Object.keys(errors).length > 0) throw new CashValidationError(errors);
}

export function createPaymentMethodRepository({ store, now = () => new Date() }: { store: SalesStore; now?: () => Date }): PaymentMethodRepository {
  if (!store) throw new TypeError('createPaymentMethodRepository requiere un store');

  function actorOf(rawActor: PaymentMethodActor): { id: number; name: string } {
    const author = normalizeAuthor(rawActor);
    if (author.id === null) throw new TypeError('Un cambio del catálogo necesita un usuario');
    return { id: author.id, name: author.name };
  }

  function nameTaken(methods: readonly PaymentMethodRecord[], name: string, except: string | null): boolean {
    const key = paymentMethodNameKey(name);
    return methods.some((method) => method.code !== except && paymentMethodNameKey(method.name) === key);
  }

  const activeLimit = (): SaleFieldErrors => ({ active: `Ya hay ${PAYMENT_METHOD_MAX_ACTIVE} formas de pago activas: desactiva una antes.` });

  async function write<T>(task: (tx: SalesStoreTx, methods: PaymentMethodRecord[]) => Promise<T>): Promise<T> {
    return store.saleTransaction(async (tx) => task(tx, await tx.ensurePaymentMethods({ lock: true })));
  }

  return Object.freeze<PaymentMethodRepository>({
    list: () => store.read((reader) => reader.paymentMethods()),

    async history(code) {
      return store.read(async (reader) => {
        if (!(await reader.paymentMethods()).some((method) => method.code === code)) throw new PaymentMethodNotFoundError();
        return reader.paymentMethodHistory(code);
      });
    },

    async create(input, rawActor) {
      const actor = actorOf(rawActor);
      const errors: SaleFieldErrors = {};
      const name = readName(input.name, errors);
      const countMode = readMode(input.countMode, errors);
      fail(errors);
      return write(async (tx, methods) => {
        if (name === null || countMode === null) throw new TypeError('validado antes');
        if (nameTaken(methods, name, null)) throw new CashValidationError({ name: 'Ya existe una forma de pago con ese nombre.' });
        if (methods.filter((method) => method.active).length >= PAYMENT_METHOD_MAX_ACTIVE) throw new CashValidationError(activeLimit());
        const at = now();
        const method: PaymentMethodRecord = {
          code: paymentMethodCodeFor(name, new Set(methods.map((entry) => entry.code))),
          name,
          countMode,
          active: true,
          position: Math.max(0, ...methods.map((entry) => entry.position)) + 1,
          version: 1,
          createdAt: at,
          updatedAt: at,
          updatedById: actor.id,
          updatedByName: actor.name,
        };
        await tx.insertPaymentMethod(method);
        await tx.addPaymentMethodChange({
          methodCode: method.code,
          action: 'crear',
          nameBefore: null,
          nameAfter: name,
          modeBefore: null,
          modeAfter: countMode,
          activeBefore: null,
          activeAfter: true,
          at,
          actorId: actor.id,
          actorName: actor.name,
        });
        return method;
      });
    },

    async update(code, input, rawActor) {
      const actor = actorOf(rawActor);
      const errors: SaleFieldErrors = {};
      const name = isBlank(input.name) ? null : readName(input.name, errors);
      let countMode: CountMode | null = null;
      if (!isBlank(input.countMode)) {
        if (isCountMode(input.countMode)) countMode = input.countMode;
        else errors.countMode = 'Elige «Por importe» o «Sin conteo».';
      }
      let active: boolean | null = null;
      if (input.active !== undefined && input.active !== null) {
        if (typeof input.active === 'boolean') active = input.active;
        else errors.active = 'Debe ser sí o no.';
      }
      const version = typeof input.version === 'number' && Number.isSafeInteger(input.version) && input.version >= 1 ? input.version : null;
      if (version === null) errors.version = 'Falta la versión: recarga la página.';
      fail(errors);
      return write(async (tx, methods) => {
        const current = methods.find((method) => method.code === code);
        if (!current) throw new PaymentMethodNotFoundError();
        if (current.version !== version) throw new CashVersionConflictError();
        const nextMode = countMode ?? current.countMode;
        const nextActive = active ?? current.active;
        if (code === CASH_METHOD && nextMode !== current.countMode) throw new PaymentMethodProtectedError('Efectivo se cuenta por denominaciones: no se puede cambiar su modo.');
        if (code === CASH_METHOD && !nextActive) throw new PaymentMethodProtectedError('Efectivo no se puede desactivar.');
        if (code !== CASH_METHOD && nextMode !== current.countMode && !SELECTABLE_MODES.includes(nextMode)) {
          throw new CashValidationError({ countMode: 'Elige «Por importe» o «Sin conteo».' });
        }
        const nextName = name ?? current.name;
        if (nextName !== current.name && nameTaken(methods, nextName, code)) throw new CashValidationError({ name: 'Ya existe una forma de pago con ese nombre.' });
        if (nextActive && !current.active && methods.filter((method) => method.active).length >= PAYMENT_METHOD_MAX_ACTIVE) throw new CashValidationError(activeLimit());
        if (nextName === current.name && nextMode === current.countMode && nextActive === current.active) return current;
        const at = now();
        const updated: PaymentMethodRecord = { ...current, name: nextName, countMode: nextMode, active: nextActive, version: current.version + 1, updatedAt: at, updatedById: actor.id, updatedByName: actor.name };
        if (!(await tx.updatePaymentMethod(updated, current.version))) throw new CashVersionConflictError();
        await tx.addPaymentMethodChange({
          methodCode: code,
          action: 'cambiar',
          nameBefore: current.name,
          nameAfter: nextName,
          modeBefore: current.countMode,
          modeAfter: nextMode,
          activeBefore: current.active,
          activeAfter: nextActive,
          at,
          actorId: actor.id,
          actorName: actor.name,
        });
        return updated;
      });
    },
  });
}
