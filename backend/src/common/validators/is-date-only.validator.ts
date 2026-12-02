import { ValidateBy, ValidationOptions } from 'class-validator';
import { isValidDate } from '../utils/date.util';

/** A real calendar date written as YYYY-MM-DD. */
export function IsDateOnly(options?: ValidationOptions): PropertyDecorator {
  return ValidateBy(
    {
      name: 'isDateOnly',
      validator: { validate: (value) => isValidDate(value) },
    },
    options,
  );
}
