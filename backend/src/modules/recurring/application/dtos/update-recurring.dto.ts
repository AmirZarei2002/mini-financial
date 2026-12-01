import { IsIn, IsInt, IsOptional, IsString } from 'class-validator';
import { TRANSACTION_TYPES } from '@common/constants/transaction-types.constant';
import { IsDateOnly } from '@common/validators/is-date-only.validator';
import { FREQUENCIES } from '../../domain/entities/recurring-transaction.entity';

export class UpdateRecurringDto {
  @IsInt()
  @IsOptional()
  account_id?: number;

  @IsInt()
  @IsOptional()
  category_id?: number;

  @IsIn(TRANSACTION_TYPES)
  @IsOptional()
  type?: string;

  @IsInt()
  @IsOptional()
  amount?: number;

  @IsIn(FREQUENCIES)
  @IsOptional()
  frequency?: string;

  @IsDateOnly()
  @IsOptional()
  next_run_on?: string;

  /** `null` removes the end date. */
  @IsDateOnly()
  @IsOptional()
  end_on?: string | null;

  @IsString()
  @IsOptional()
  description?: string | null;
}
