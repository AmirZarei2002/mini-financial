import { DomainException } from '../exceptions/domain.exception';
import { isValidDate } from './date.util';

/** Small shared checks the domain entities use to protect their own data. */
export const Rules = {
  notBlank(property: string, value: string, maxLength: number): string {
    const trimmed = (value ?? '').trim();
    if (trimmed === '') {
      throw new DomainException(`${property} نباید خالی باشد`, property);
    }
    if ([...trimmed].length > maxLength) {
      throw new DomainException(
        `${property} حداکثر ${maxLength} کاراکتر است`,
        property,
      );
    }
    return trimmed;
  },

  /** R2: amounts are whole tomans and greater than zero. */
  positiveAmount(property: string, amount: number): number {
    if (!Number.isSafeInteger(amount) || amount <= 0) {
      throw new DomainException(
        'مبلغ باید عدد صحیح بزرگ‌تر از صفر باشد',
        property,
      );
    }
    return amount;
  },

  oneOf<T extends string>(
    property: string,
    value: string,
    allowed: readonly T[],
  ): T {
    if (!allowed.includes(value as T)) {
      throw new DomainException(
        `${property} باید یکی از این‌ها باشد: ${allowed.join(', ')}`,
        property,
      );
    }
    return value as T;
  },

  date(property: string, value: string): string {
    if (!isValidDate(value)) {
      throw new DomainException(
        `${property} باید تاریخ به شکل YYYY-MM-DD باشد`,
        property,
      );
    }
    return value;
  },
};
