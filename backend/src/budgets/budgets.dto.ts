import { IsInt, IsOptional } from 'class-validator';
import { IsDateOnly } from '../common/validation';

export class CreateBudgetDto {
  @IsInt() category_id: number;
  @IsInt() amount: number;
  @IsDateOnly() period_start: string;
  @IsDateOnly() period_end: string;
}

export class UpdateBudgetDto {
  @IsOptional() @IsInt() amount?: number;
  @IsOptional() @IsDateOnly() period_start?: string;
  @IsOptional() @IsDateOnly() period_end?: string;
}

export class BudgetQueryDto {
  @IsOptional() @IsDateOnly() active_on?: string;
}
