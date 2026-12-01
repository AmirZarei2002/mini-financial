import { ValidationError, ValidationPipe } from '@nestjs/common';
import { ValidateBy, ValidationOptions } from 'class-validator';
import { isValidDate } from './rules';
import { ApiError } from './api-exception.filter';

/** A real calendar date written as YYYY-MM-DD. */
export function IsDateOnly(options?: ValidationOptions): PropertyDecorator {
  return ValidateBy({ name: 'isDateOnly', validator: { validate: (value) => isValidDate(value) } }, options);
}

const MESSAGES: Record<string, (field: string) => string> = {
  isInt: (f) => `${f} باید عدد صحیح باشد`,
  isString: (f) => `${f} باید متن باشد`,
  isNotEmpty: (f) => `${f} نباید خالی باشد`,
  isIn: (f) => `${f} مقدار معتبری ندارد`,
  isDateOnly: (f) => `${f} باید تاریخ به شکل YYYY-MM-DD باشد`,
  isBoolean: (f) => `${f} باید true یا false باشد`,
  isArray: (f) => `${f} باید آرایه‌ای از شناسه‌ها باشد`,
  isEmail: (f) => `${f} معتبر نیست`,
};

function messageFor(error: ValidationError): string {
  if (error.value === undefined || error.value === null || error.value === '') return `${error.property} الزامی است`;
  const [key, message] = Object.entries(error.constraints ?? {})[0] ?? [];
  if (message && /[\u0600-\u06FF]/.test(message)) return message; // custom Persian message on the decorator
  return MESSAGES[key]?.(error.property) ?? `${error.property} نامعتبر است`;
}

/** Validates DTOs (class-validator) and reports errors in Persian, per field, with status 422. */
export function createValidationPipe(): ValidationPipe {
  return new ValidationPipe({
    whitelist: true,
    transform: true,
    exceptionFactory: (errors) => {
      const fields = Object.fromEntries(errors.map((e) => [e.property, messageFor(e)]));
      return new ApiError(422, Object.values(fields)[0] ?? 'ورودی نامعتبر است', fields);
    },
  });
}
