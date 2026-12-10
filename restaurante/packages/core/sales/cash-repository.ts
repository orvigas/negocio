import { createHash } from 'node:crypto';

import { IdempotencyRaceError, businessDate, normalizeAuthor } from '../inventory/index.ts';
import { annexLines, applyCount, computeCut, countableLines, type AnnexLine, type CutSaleRow } from './cash-math.ts';
import {
  CASH_COUNT_MAX_PIECES,
  CASH_METHOD,
  CASH_NOTE_MAX,
  CASH_OTHER_COINS_MAX_CENTS,
  DENOMINATIONS,
  isCashMovementType,
  isPaymentMethodCode,
  type CashAdjustment,
  type CashCountLine,
  type CashCut,
  type CashCutFigures,
  type CashMovement,
  type CashMovementType,
  type CashSession,
  type CashSetting,
  type CashSettingChange,
  type CountMode,
} from './cash-schema.ts';
import {
  CashAlreadyCutError,
  CashCutNotFoundError,
  CashKeyReusedError,
  CashSessionClosedError,
  CashSessionMismatchError,
  CashSessionOpenError,
  CashValidationError,
  CashVersionConflictError,
  type SaleFieldErrors,
} from './errors.ts';
import { SALE_MAX_TOTAL_CENTS, type Sale } from './sale-schema.ts';
import type { SalesStore, SalesStoreReader } from './sales-store.ts';

/**
 * Caja del local (REQ-F-057, E2 T2): fondo sugerido, apertura con conteo, movimientos, corte X, corte Z ciego,
 * historial con su anexo y «Fuera de corte».
 *
 * - Una sola sesión abierta (RN-T2-1): la garantiza la base (`open_slot` único, DT-T2-5).
 * - Apertura, movimientos y Z son idempotentes con una clave persistente `<actorId>:<tipo>:<requestId>` y la
 *   huella del cuerpo ya validado (como DT-3 de REQ-F-056): la misma clave con otros datos es CashKeyReusedError.
 * - El Z toma el candado exclusivo de la sesión como primera sentencia (DT-T2-8): espera a las ventas y los
 *   movimientos en curso (que la tienen compartida) y los que llegan después la ven cerrada.
 * - El Z guarda una copia fija (DT-T2-11); lo posterior va a su anexo y nunca cambia sus cifras (RN-T2-4).
 * - El dominio no conoce los roles ni la privacidad del corte ciego: la API decide qué devuelve a cada rol.
 */

export interface CashActor {
  id: number;
  name: string;
}

/** Conteo por denominación: piezas por `denominationKey` y el importe de «Otras monedas». */
export interface CashCountInput {
  pieces?: unknown;
  otherCents?: unknown;
}

export interface CashOpenInput {
  count?: unknown;
  note?: unknown;
}

export interface CashMovementInput {
  type?: unknown;
  amountCents?: unknown;
  reason?: unknown;
}

export interface CashCloseInput {
  sessionId?: unknown;
  /** Conteo del efectivo por denominación. */
  cash?: unknown;
  /** Total contado por código de las formas «por importe». */
  amounts?: unknown;
}

export interface CashCountMethod {
  code: string;
  name: string;
  countMode: CountMode;
}

export interface CashState {
  today: string;
  setting: CashSetting;
  session: CashSession | null;
  /** PC-4: fecha del negocio de una sesión abierta desde un día anterior, o null. */
  staleSince: string | null;
  /** Formas que se cuentan en el Z de la sesión abierta (D-T2-5, PC-12); vacío sin sesión. */
  countMethods: CashCountMethod[];
}

export interface CashCutX {
  session: CashSession;
  figures: CashCutFigures;
  movements: CashMovement[];
}

export interface CashCutDetail {
  session: CashSession;
  cut: CashCut;
  movements: CashMovement[];
  annex: {
    entries: (CashAdjustment & { sale: CutSaleRow & { folio: number; soldAt: Date } })[];
    lines: AnnexLine[];
  };
}

export interface CashPage<T> {
  items: T[];
  page: { number: number; size: number; total: number };
}

export interface CashRepository {
  today(): string;
  setting(): Promise<CashSetting>;
  settingHistory(): Promise<CashSettingChange[]>;
  setSuggestedFloat(input: { amountCents?: unknown; version?: unknown }, actor: CashActor): Promise<CashSetting>;
  state(): Promise<CashState>;
  open(input: CashOpenInput, actor: CashActor, options: { requestId: unknown }): Promise<{ session: CashSession; replayed: boolean }>;
  addMovement(input: CashMovementInput, actor: CashActor, options: { requestId: unknown }): Promise<{ movement: CashMovement; replayed: boolean }>;
  /** Movimientos de la sesión abierta (vacío sin sesión). */
  movements(): Promise<CashMovement[]>;
  /** Corte X: lectura de la sesión abierta, sin cerrarla (RF-T2-8). */
  cutX(): Promise<CashCutX>;
  /** Corte Z ciego: cierra la sesión con lo contado (RF-T2-9). */
  close(input: CashCloseInput, actor: CashActor, options: { requestId: unknown }): Promise<{ cut: CashCut; replayed: boolean }>;
  cuts(filter?: { page?: unknown }): Promise<CashPage<{ session: CashSession; cut: CashCut }>>;
  cut(sessionId: number): Promise<CashCutDetail>;
  outOfCut(filter?: { page?: unknown }): Promise<CashPage<Sale>>;
}

export const CASH_PAGE_SIZE = 50;
const REQUEST_ID = /^[A-Za-z0-9_-]{16,64}$/;
/** Clave de una denominación en el conteo: el billete de $20 y la moneda de $20 valen lo mismo. */
export const denominationKey = (denomination: { kind: string; cents: number }): string => `${denomination.kind}-${denomination.cents}`;

const isBlank = (raw: unknown): boolean => raw === undefined || raw === null || (typeof raw === 'string' && raw.trim() === '');
const isRecord = (raw: unknown): raw is Record<string, unknown> => typeof raw === 'object' && raw !== null && !Array.isArray(raw);
const canonical = (value: unknown): string => JSON.stringify(value, (_key, entry: unknown) => (entry instanceof Date ? entry.toISOString() : entry));
const hashOf = (type: string, input: unknown): string => createHash('sha256').update(canonical({ type, input })).digest('hex');
const pesos = (cents: number): string => `${cents < 0 ? '-' : ''}$${(Math.abs(cents) / 100).toFixed(2)}`;

function fail(errors: SaleFieldErrors): void {
  if (Object.keys(errors).length > 0) throw new CashValidationError(errors);
}

/** Entero de `min` a `max` (número o texto de dígitos), o null. */
function readInt(raw: unknown, min: number, max: number): number | null {
  const value = typeof raw === 'number' ? raw : typeof raw === 'string' && /^\d{1,12}$/.test(raw.trim()) ? Number(raw.trim()) : Number.NaN;
  return Number.isSafeInteger(value) && value >= min && value <= max ? value : null;
}

function readText(raw: unknown, field: string, missing: string, errors: SaleFieldErrors): string | null {
  if (isBlank(raw)) {
    errors[field] = missing;
    return null;
  }
  if (typeof raw !== 'string') {
    errors[field] = 'Debe ser texto.';
    return null;
  }
  const text = raw.trim().normalize('NFC');
  if ([...text].length > CASH_NOTE_MAX) {
    errors[field] = `Máximo ${CASH_NOTE_MAX} caracteres.`;
    return null;
  }
  return text;
}

/** Conteo por denominación (PC-1 y PC-2). Una denominación que falta vale 0 piezas. */
export function readCashCount(raw: unknown, field: string, errors: SaleFieldErrors): { lines: CashCountLine[]; totalCents: number } {
  const input = isRecord(raw) ? raw : {};
  if (!isRecord(raw)) errors[field] = 'Cuenta el efectivo por denominación.';
  const pieces = isRecord(input.pieces) ? input.pieces : {};
  if (!isBlank(input.pieces) && !isRecord(input.pieces)) errors[`${field}.pieces`] = 'Conteo no válido.';
  const known = new Set(DENOMINATIONS.map(denominationKey));
  for (const key of Object.keys(pieces)) if (!known.has(key)) errors[`${field}.${key}`] = 'Denominación desconocida.';
  const lines: CashCountLine[] = DENOMINATIONS.map((denomination) => {
    const key = denominationKey(denomination);
    const value = pieces[key];
    const count = isBlank(value) ? 0 : readInt(value, 0, CASH_COUNT_MAX_PIECES);
    if (count === null) errors[`${field}.${key}`] = `Escribe un número entero de piezas, de 0 a ${CASH_COUNT_MAX_PIECES.toLocaleString('es-MX')}.`;
    const piecesCount = count ?? 0;
    return { kind: denomination.kind, denominationCents: denomination.cents, pieces: piecesCount, amountCents: piecesCount * denomination.cents };
  });
  const other = isBlank(input.otherCents) ? 0 : readInt(input.otherCents, 0, CASH_OTHER_COINS_MAX_CENTS);
  if (other === null) errors[`${field}.otherCents`] = `Escribe el importe de las otras monedas, de $0 a ${pesos(CASH_OTHER_COINS_MAX_CENTS)}.`;
  lines.push({ kind: 'otras', denominationCents: null, pieces: 0, amountCents: other ?? 0 });
  return { lines, totalCents: lines.reduce((sum, line) => sum + line.amountCents, 0) };
}

export function createCashRepository({ store, timeZone, now = () => new Date() }: { store: SalesStore; timeZone: string; now?: () => Date }): CashRepository {
  if (!store) throw new TypeError('createCashRepository requiere un store');
  if (typeof timeZone !== 'string' || timeZone === '') throw new TypeError('createCashRepository requiere la zona horaria del negocio');

  const today = (): string => businessDate(now(), timeZone);

  function actorOf(rawActor: CashActor): { id: number; name: string } {
    const author = normalizeAuthor(rawActor);
    if (author.id === null) throw new TypeError('Una operación de caja necesita un usuario');
    return { id: author.id, name: author.name };
  }

  function requestKey(actorId: number, type: string, requestId: unknown): string {
    if (typeof requestId !== 'string' || !REQUEST_ID.test(requestId)) throw new CashValidationError({ requestId: 'Falta el identificador del envío: recarga la página e inténtalo de nuevo.' });
    return `${actorId}:${type}:${requestId}`;
  }

  function readPage(raw: unknown): number {
    if (isBlank(raw)) return 1;
    const page = readInt(raw, 1, 99_999);
    if (page === null) throw new CashValidationError({ page: 'La página debe ser un entero positivo.' });
    return page;
  }

  /** Cifras de la sesión con lo que hay ahora (X, y el Z antes de guardar). */
  async function figuresOf(reader: SalesStoreReader, session: CashSession): Promise<CashCutFigures> {
    const [methods, sales, movements] = await Promise.all([reader.paymentMethods(), reader.cutSales(session.id), reader.cashMovements(session.id)]);
    return computeCut({ floatCents: session.floatCents, movements, sales, methods });
  }

  const countMethodsOf = (figures: CashCutFigures): CashCountMethod[] => countableLines(figures.lines).map((line) => ({ code: line.methodCode, name: line.methodName, countMode: line.countMode }));

  return Object.freeze<CashRepository>({
    today,

    setting: () => store.read((reader) => reader.cashSetting()),
    settingHistory: () => store.read((reader) => reader.cashSettingHistory()),

    async setSuggestedFloat(input, rawActor) {
      const actor = actorOf(rawActor);
      const errors: SaleFieldErrors = {};
      const amount = readInt(input.amountCents, 0, SALE_MAX_TOTAL_CENTS);
      if (amount === null) errors.amountCents = `Escribe un importe de $0 a ${pesos(SALE_MAX_TOTAL_CENTS)}.`;
      const version = readInt(input.version, 1, Number.MAX_SAFE_INTEGER);
      if (version === null) errors.version = 'Falta la versión: recarga la página.';
      fail(errors);
      return store.saleTransaction(async (tx) => {
        const current = await tx.cashSetting();
        if (current.version !== version) throw new CashVersionConflictError();
        if (current.suggestedFloatCents === amount) return current;
        const at = now();
        const next: CashSetting = { suggestedFloatCents: amount ?? 0, version: current.version + 1, updatedAt: at, updatedById: actor.id, updatedByName: actor.name };
        if (!(await tx.saveCashSetting(next, current.version))) throw new CashVersionConflictError();
        await tx.addCashSettingChange({ beforeCents: current.suggestedFloatCents, afterCents: next.suggestedFloatCents, at, actorId: actor.id, actorName: actor.name });
        return next;
      });
    },

    async state() {
      return store.read(async (reader) => {
        const [setting, session] = await Promise.all([reader.cashSetting(), reader.openCashSession()]);
        const current = today();
        const countMethods = session ? countMethodsOf(await figuresOf(reader, session)) : [];
        return { today: current, setting, session, staleSince: session && session.businessDate < current ? session.businessDate : null, countMethods };
      });
    },

    async open(input, rawActor, { requestId }) {
      const actor = actorOf(rawActor);
      const key = requestKey(actor.id, 'apertura', requestId);
      const errors: SaleFieldErrors = {};
      const count = readCashCount(input.count, 'count', errors);
      let note: string | null = null;
      if (!isBlank(input.note)) note = readText(input.note, 'note', '', errors);
      fail(errors);
      const hash = hashOf('apertura', { count: count.lines, note });
      const replay = (session: CashSession) => {
        if (session.requestHash !== hash) throw new CashKeyReusedError();
        return { session, replayed: true };
      };
      try {
        return await store.saleTransaction(async (tx) => {
          const existing = await tx.cashSessionByIdempotencyKey(key);
          if (existing) return replay(existing);
          const open = await tx.openCashSession();
          if (open) throw new CashSessionOpenError(open);
          const setting = await tx.cashSetting();
          // D-T2-4 y PT-3: si el fondo contado no es el sugerido, la nota es obligatoria.
          if (count.totalCents !== setting.suggestedFloatCents && note === null) {
            throw new CashValidationError({ note: `Contaste ${pesos(count.totalCents)} y el fondo sugerido es ${pesos(setting.suggestedFloatCents)}: escribe por qué es distinto.` });
          }
          const at = now();
          const session = await tx.insertCashSession({
            status: 'abierta',
            businessDate: businessDate(at, timeZone),
            openedAt: at,
            openedById: actor.id,
            openedByName: actor.name,
            floatCents: count.totalCents,
            suggestedFloatCents: setting.suggestedFloatCents,
            openNote: note,
            openCount: count.lines,
            idempotencyKey: key,
            requestHash: hash,
            closedAt: null,
            closedById: null,
            closedByName: null,
          });
          return { session, replayed: false };
        });
      } catch (err) {
        if (!(err instanceof IdempotencyRaceError)) throw err;
        // Dos aperturas simultáneas (CA-T2-1): la misma clave es un reenvío; otra, la caja ya está abierta.
        const { existing, open } = await store.read(async (reader) => ({ existing: await reader.cashSessionByIdempotencyKey(key), open: await reader.openCashSession() }));
        if (existing) return replay(existing);
        if (open) throw new CashSessionOpenError(open);
        throw err;
      }
    },

    async addMovement(input, rawActor, { requestId }) {
      const actor = actorOf(rawActor);
      const key = requestKey(actor.id, 'movimiento', requestId);
      const errors: SaleFieldErrors = {};
      const type: CashMovementType | null = isCashMovementType(input.type) ? input.type : null;
      if (type === null) errors.type = 'Elige Entrada, Retiro o Pago de propinas.';
      const amount = readInt(input.amountCents, 1, SALE_MAX_TOTAL_CENTS);
      if (amount === null) errors.amountCents = `Escribe un importe mayor que $0 y de hasta ${pesos(SALE_MAX_TOTAL_CENTS)}.`;
      const reason = readText(input.reason, 'reason', 'Escribe el motivo del movimiento.', errors);
      fail(errors);
      const parsed = { type, amountCents: amount, reason };
      const hash = hashOf('movimiento', parsed);
      const replay = (movement: CashMovement) => {
        if (movement.requestHash !== hash) throw new CashKeyReusedError();
        return { movement, replayed: true };
      };
      try {
        return await store.saleTransaction(async (tx) => {
          const existing = await tx.cashMovementByIdempotencyKey(key);
          if (existing) return replay(existing);
          const open = await tx.openCashSession();
          // DT-T2-8: candado compartido; un Z en curso cierra la sesión antes o espera a este movimiento.
          if (!open || (await tx.lockCashSession(open.id, 'share')) !== 'abierta') throw new CashSessionClosedError();
          const movement = await tx.insertCashMovement({
            sessionId: open.id,
            type: type ?? 'entrada',
            amountCents: amount ?? 0,
            reason: reason ?? '',
            at: now(),
            actorId: actor.id,
            actorName: actor.name,
            idempotencyKey: key,
            requestHash: hash,
          });
          return { movement, replayed: false };
        });
      } catch (err) {
        if (!(err instanceof IdempotencyRaceError)) throw err;
        const existing = await store.read((reader) => reader.cashMovementByIdempotencyKey(key));
        if (existing) return replay(existing);
        throw err;
      }
    },

    async movements() {
      return store.read(async (reader) => {
        const open = await reader.openCashSession();
        return open ? reader.cashMovements(open.id) : [];
      });
    },

    async cutX() {
      return store.read(async (reader) => {
        const session = await reader.openCashSession();
        if (!session) throw new CashSessionClosedError();
        const [figures, movements] = await Promise.all([figuresOf(reader, session), reader.cashMovements(session.id)]);
        return { session, figures, movements };
      });
    },

    async close(input, rawActor, { requestId }) {
      const actor = actorOf(rawActor);
      const key = requestKey(actor.id, 'corte', requestId);
      const errors: SaleFieldErrors = {};
      const sessionId = readInt(input.sessionId, 1, Number.MAX_SAFE_INTEGER);
      if (sessionId === null) errors.sessionId = 'Falta la caja que se corta: recarga la página.';
      const cash = readCashCount(input.cash, 'cash', errors);
      const amounts = new Map<string, number>();
      if (!isBlank(input.amounts) && !isRecord(input.amounts)) errors.amounts = 'Conteo no válido.';
      for (const [code, raw] of Object.entries(isRecord(input.amounts) ? input.amounts : {})) {
        if (!isPaymentMethodCode(code) || code === CASH_METHOD) {
          errors[`amounts.${code}`] = 'Esa forma de pago no se cuenta por importe.';
          continue;
        }
        if (isBlank(raw)) continue;
        const value = readInt(raw, 0, Number.MAX_SAFE_INTEGER);
        if (value === null) errors[`amounts.${code}`] = 'Escribe el total contado, de $0 o más.';
        else amounts.set(code, value);
      }
      fail(errors);
      const hash = hashOf('corte', { sessionId, cash: cash.lines, amounts: [...amounts].sort(([a], [b]) => a.localeCompare(b)) });
      const replay = (cut: CashCut) => {
        if (cut.requestHash !== hash) throw new CashKeyReusedError();
        return { cut, replayed: true };
      };
      try {
        return await store.saleTransaction(async (tx) => {
          const existing = await tx.cashCutByIdempotencyKey(key);
          if (existing) return replay(existing);
          // DT-T2-8: candado exclusivo de la sesión, la primera escritura del Z.
          const status = await tx.lockCashSession(sessionId ?? 0, 'update');
          if (status === null) throw new CashSessionMismatchError();
          if (status === 'cerrada') {
            // DEF-001: un envío simultáneo con la misma clave esperó al candado del Z que la guardó.
            // En READ COMMITTED esta lectura ya ve ese Z confirmado: es un reenvío, no «ya cortado».
            const committed = await tx.cashCutByIdempotencyKey(key);
            if (committed) return replay(committed);
            if (await tx.cashCut(sessionId ?? 0)) throw new CashAlreadyCutError();
            throw new CashSessionMismatchError();
          }
          const session = await tx.cashSessionById(sessionId ?? 0);
          if (!session) throw new CashSessionMismatchError();
          await tx.ensurePaymentMethods({ lock: false });
          const figures = await figuresOf(tx, session);
          const countable = countableLines(figures.lines);
          const missing: SaleFieldErrors = {};
          for (const line of countable) if (line.methodCode !== CASH_METHOD && !amounts.has(line.methodCode)) missing[`amounts.${line.methodCode}`] = `Escribe el total contado de ${line.methodName}.`;
          for (const code of amounts.keys()) if (!countable.some((line) => line.methodCode === code)) missing[`amounts.${code}`] = 'Esa forma de pago no se cuenta en este corte.';
          fail(missing);
          const counted = new Map(amounts);
          counted.set(CASH_METHOD, cash.totalCents);
          const at = now();
          const cut: CashCut = {
            ...figures,
            lines: applyCount(figures.lines, counted),
            sessionId: session.id,
            closedAt: at,
            closedById: actor.id,
            closedByName: actor.name,
            idempotencyKey: key,
            requestHash: hash,
            count: cash.lines,
          };
          if (!(await tx.closeCashSession(session.id, { closedAt: at, closedById: actor.id, closedByName: actor.name }))) throw new CashAlreadyCutError();
          await tx.insertCashCut(cut);
          return { cut, replayed: false };
        });
      } catch (err) {
        if (!(err instanceof IdempotencyRaceError)) throw err;
        const existing = await store.read((reader) => reader.cashCutByIdempotencyKey(key));
        if (existing) return replay(existing);
        throw new CashAlreadyCutError();
      }
    },

    async cuts(filter = {}) {
      const page = readPage(filter.page);
      const { cuts, total } = await store.read((reader) => reader.listCashCuts({ page, pageSize: CASH_PAGE_SIZE }));
      return { items: cuts, page: { number: page, size: CASH_PAGE_SIZE, total } };
    },

    async cut(sessionId) {
      return store.read(async (reader) => {
        const [session, cut] = await Promise.all([reader.cashSessionById(sessionId), reader.cashCut(sessionId)]);
        if (!session || !cut) throw new CashCutNotFoundError();
        const [movements, entries, methods] = await Promise.all([reader.cashMovements(sessionId), reader.cashAdjustments(sessionId), reader.paymentMethods()]);
        return { session, cut, movements, annex: { entries, lines: annexLines(cut.lines, entries, methods) } };
      });
    },

    async outOfCut(filter = {}) {
      const page = readPage(filter.page);
      const { sales, total } = await store.read((reader) => reader.outOfCutSales({ page, pageSize: CASH_PAGE_SIZE }));
      return { items: sales, page: { number: page, size: CASH_PAGE_SIZE, total } };
    },
  });
}
