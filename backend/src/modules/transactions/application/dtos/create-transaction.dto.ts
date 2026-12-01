import { IsArray, IsIn, IsInt, IsOptional, IsString } from 'class-validator';
import { TRANSACTION_TYPES } from '@common/constants/transaction-types.constant';
import { IsDateOnly } from '@common/validators/is-date-only.validator';

export class CreateTransactionDto {
  @IsInt()
  account_id: number;

  @IsInt()
  category_id: number;

  @IsIn(TRANSACTION_TYPES)
  type: string;

  @IsInt()
  amount: number;

  @IsDateOnly()
  date: string;

  @IsString()
  @IsOptional()
  description?: string | null;

  @IsArray()
  @IsInt({ each: true })
  @IsOptional()
  tag_ids?: number[];
}
