import { IsInt } from 'class-validator';
import { IsDateOnly } from '@common/validators/is-date-only.validator';

export class CreateBudgetDto {
  @IsInt()
  category_id: number;

  @IsInt()
  amount: number;

  @IsDateOnly()
  period_start: string;

  @IsDateOnly()
  period_end: string;
}
