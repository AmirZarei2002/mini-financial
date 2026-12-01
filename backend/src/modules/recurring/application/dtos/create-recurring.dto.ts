import { IsIn, IsInt, IsOptional, IsString } from 'class-validator';
import { TRANSACTION_TYPES } from '@common/constants/transaction-types.constant';
import { IsDateOnly } from '@common/validators/is-date-only.validator';
import { FREQUENCIES } from '../../domain/entities/recurring-transaction.entity';

export class CreateRecurringDto {
  @IsInt()
  account_id: number;

  @IsInt()
  category_id: number;

  @IsIn(TRANSACTION_TYPES)
  type: string;

  @IsInt()
  amount: number;

  @IsIn(FREQUENCIES)
  frequency: string;

  @IsDateOnly()
  start_on: string;

  @IsDateOnly()
  @IsOptional()
  end_on?: string | null;

  @IsString()
  @IsOptional()
  description?: string | null;
}
