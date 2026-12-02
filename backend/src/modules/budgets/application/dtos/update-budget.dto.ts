import { IsInt, IsOptional } from 'class-validator';
import { IsDateOnly } from '@common/validators/is-date-only.validator';

export class UpdateBudgetDto {
  @IsInt()
  @IsOptional()
  amount?: number;

  @IsDateOnly()
  @IsOptional()
  period_start?: string;

  @IsDateOnly()
  @IsOptional()
  period_end?: string;
}
