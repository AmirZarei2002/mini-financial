import { IsIn, IsInt, IsOptional, IsString } from 'class-validator';
import { TRANSACTION_TYPES } from '../categories/category';
import { IsDateOnly } from '../common/validation';
import { FREQUENCIES } from './recurring-transaction';

export class CreateRecurringDto {
  @IsInt() account_id: number;
  @IsInt() category_id: number;
  @IsIn(TRANSACTION_TYPES) type: string;
  @IsInt() amount: number;
  @IsIn(FREQUENCIES) frequency: string;
  @IsDateOnly() start_on: string;
  @IsOptional() @IsDateOnly() end_on?: string | null;
  @IsOptional() @IsString() description?: string | null;
}

export class UpdateRecurringDto {
  @IsOptional() @IsInt() account_id?: number;
  @IsOptional() @IsInt() category_id?: number;
  @IsOptional() @IsIn(TRANSACTION_TYPES) type?: string;
  @IsOptional() @IsInt() amount?: number;
  @IsOptional() @IsIn(FREQUENCIES) frequency?: string;
  @IsOptional() @IsDateOnly() next_run_on?: string;
  /** `null` removes the end date. */
  @IsOptional() @IsDateOnly() end_on?: string | null;
  @IsOptional() @IsString() description?: string | null;
}
