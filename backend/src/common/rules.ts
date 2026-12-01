import { DomainError } from './domain-error';

/** Small shared checks the domain classes use to protect their own data. */
export const Rules = {
  notBlank(field: string, value: string, maxLength: number): string {
    const trimmed = (value ?? '').trim();
    if (trimmed === '') throw new DomainError(`${field} نباید خالی باشد`, field);
    if ([...trimmed].length > maxLength) throw new DomainError(`${field} حداکثر ${maxLength} کاراکتر است`, field);
    return trimmed;
  },

  /** R2: amounts are whole tomans and greater than zero. */
  positiveAmount(field: string, amount: number): number {
    if (!Number.isInteger(amount) || amount <= 0) throw new DomainError('مبلغ باید عدد صحیح بزرگ‌تر از صفر باشد', field);
    return amount;
  },

  oneOf<T extends string>(field: string, value: string, allowed: readonly T[]): T {
    if (!allowed.includes(value as T)) throw new DomainError(`${field} باید یکی از این‌ها باشد: ${allowed.join(', ')}`, field);
    return value as T;
  },

  date(field: string, value: string): string {
    if (!isValidDate(value)) throw new DomainError(`${field} باید تاریخ به شکل YYYY-MM-DD باشد`, field);
    return value;
  },
};

export function isValidDate(value: unknown): value is string {
  if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const d = new Date(`${value}T00:00:00Z`);
  return !Number.isNaN(d.getTime()) && d.toISOString().slice(0, 10) === value;
}

export function lastDayOfMonth(year: number, month: number): number {
  return new Date(Date.UTC(year, month, 0)).getUTCDate();
}

export function addDays(date: string, days: number): string {
  const d = new Date(`${date}T00:00:00Z`);
  d.setUTCDate(d.getUTCDate() + days);
  return d.toISOString().slice(0, 10);
}

/** Moves forward whole months, keeping `anchorDay` where the month allows (Jan 31 -> Feb 28 -> Mar 31). */
export function addMonths(date: string, months: number, anchorDay: number): string {
  const [y, m] = date.split('-').map(Number);
  const index = y * 12 + (m - 1) + months;
  const year = Math.floor(index / 12);
  const month = (index % 12) + 1;
  const day = Math.min(anchorDay, lastDayOfMonth(year, month));
  return `${year}-${String(month).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
}
