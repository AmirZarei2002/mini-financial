import { IsOptional } from 'class-validator';
import { IsDateOnly } from '@common/validators/is-date-only.validator';

export class BudgetQueryDto {
  @IsDateOnly()
  @IsOptional()
  active_on?: string;
}
