import {
  BadRequestException,
  ValidationError,
  ValidationPipeOptions,
} from '@nestjs/common';

/** Persian messages for the class-validator constraints used in the DTOs. */
const MESSAGES: Record<string, (property: string) => string> = {
  isInt: (p) => `${p} باید عدد صحیح باشد`,
  isString: (p) => `${p} باید متن باشد`,
  isNotEmpty: (p) => `${p} نباید خالی باشد`,
  isIn: (p) => `${p} مقدار معتبری ندارد`,
  isDateOnly: (p) => `${p} باید تاریخ به شکل YYYY-MM-DD باشد`,
  isBoolean: (p) => `${p} باید true یا false باشد`,
  isArray: (p) => `${p} باید آرایه باشد`,
  isEmail: (p) => `${p} معتبر نیست`,
  isDefined: (p) => `${p} الزامی است`,
};

const PERSIAN = /[؀-ۿ]/;

function translate(error: ValidationError): string[] {
  if (error.value === undefined || error.value === null || error.value === '') {
    return [`${error.property} الزامی است`];
  }
  return Object.entries(error.constraints ?? {}).map(([key, message]) =>
    PERSIAN.test(message)
      ? message
      : (MESSAGES[key]?.(error.property) ?? message),
  );
}

export const validationPipeOptions: ValidationPipeOptions = {
  transform: true,
  whitelist: true,
  exceptionFactory: (validationErrors: ValidationError[] = []) => {
    const errors: Array<{ property: string; errors: string[] }> = [];

    const collect = (list: ValidationError[], parentProperty = '') => {
      for (const error of list) {
        const property = parentProperty
          ? `${parentProperty}.${error.property}`
          : error.property;
        if (error.constraints) {
          errors.push({ property, errors: translate(error) });
        }
        if (error.children?.length) {
          collect(error.children, property);
        }
      }
    };
    collect(validationErrors);

    return new BadRequestException({
      message: 'validation error',
      errors,
    });
  },
};
