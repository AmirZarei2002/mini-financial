import { IsOptional, Matches } from 'class-validator';
import { IsDateOnly } from '@common/validators/is-date-only.validator';

export class PeriodQueryDto {
  @IsDateOnly()
  from: string;

  @IsDateOnly()
  to: string;
}

export class MonthQueryDto {
  @Matches(/^\d{4}-(0[1-9]|1[0-2])$/, {
    message: 'month باید به شکل YYYY-MM باشد',
  })
  @IsOptional()
  month?: string;
}
