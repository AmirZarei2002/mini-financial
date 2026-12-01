import { IsArray, IsIn, IsInt, IsOptional, IsString } from 'class-validator';
import { TRANSACTION_TYPES } from '@common/constants/transaction-types.constant';
import { IsDateOnly } from '@common/validators/is-date-only.validator';

export class UpdateTransactionDto {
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

  @IsDateOnly()
  @IsOptional()
  date?: string;

  /** `null` clears the description. */
  @IsString()
  @IsOptional()
  description?: string | null;

  @IsArray()
  @IsInt({ each: true })
  @IsOptional()
  tag_ids?: number[];
}
