import { dayNumber } from './business-date.ts';
import type { FieldErrors } from './errors.ts';

/**
 * Filtros de los reportes del inventario (REQ-F-053, T5): rango de fechas en días de BUSINESS_TIMEZONE
 * (RN-T5-1 y RN-T5-2) y la fecha de la valorización. Sin base de datos: cada error va a su campo.
 */

/** Rango máximo, en días contados de forma inclusiva (PV-T5-9). */
export const REPORT_MAX_DAYS = 366;

export interface DateRange {
  /** `AAAA-MM-DD`, inclusivo. */
  from: string;
  /** `AAAA-MM-DD`, inclusivo. */
  to: string;
}

const isBlank = (raw: unknown): boolean => raw === undefined || raw === null || (typeof raw === 'string' && raw.trim() === '');

/** Día 1 del mes de `today`. */
export const monthStart = (today: string): string => `${today.slice(0, 8)}01`;

/** Una fecha de un filtro: vacía, `fallback`; si no, una fecha real que no es futura. */
function readDay(raw: unknown, field: string, today: string, fallback: string, errors: FieldErrors): string {
  if (isBlank(raw)) return fallback;
  const value = typeof raw === 'string' ? raw.trim() : '';
  const day = dayNumber(value);
  if (day === null) {
    errors[field] = 'Escribe una fecha válida.';
    return fallback;
  }
  if (day > (dayNumber(today) ?? day)) {
    errors[field] = 'La fecha no puede ser futura.';
    return fallback;
  }
  return value;
}

/**
 * Rango de un reporte (RN-T5-2): por defecto, del día 1 del mes en curso a hoy; sin fechas futuras, «desde»
 * no posterior a «hasta» y como mucho 366 días. Los errores van a `from` y `to`.
 */
export function readDateRange(input: { from?: unknown; to?: unknown }, today: string, errors: FieldErrors): DateRange {
  const from = readDay(input.from, 'from', today, monthStart(today), errors);
  const to = readDay(input.to, 'to', today, today, errors);
  if (errors.from || errors.to) return { from, to };
  const span = (dayNumber(to) ?? 0) - (dayNumber(from) ?? 0);
  if (span < 0) errors.from = '«Desde» no puede ser posterior a «Hasta».';
  else if (span + 1 > REPORT_MAX_DAYS) errors.from = `El rango puede ser de hasta ${REPORT_MAX_DAYS} días.`;
  return { from, to };
}

/** Fecha de la valorización: vacía u hoy es la actual (null); si no, un día pasado. */
export function readValuationDate(raw: unknown, today: string, errors: FieldErrors): string | null {
  const day = readDay(raw, 'date', today, today, errors);
  return errors.date || day === today ? null : day;
}
