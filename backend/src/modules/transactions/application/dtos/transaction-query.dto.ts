import { Type } from 'class-transformer';
import { IsIn, IsInt, IsOptional, IsString } from 'class-validator';
import { TRANSACTION_TYPES } from '@common/constants/transaction-types.constant';
import { IsDateOnly } from '@common/validators/is-date-only.validator';

/** FR5 filters: GET /api/v1/transactions?category_id=9&from=2026-10-01&min_amount=100000 */
export class TransactionQueryDto {
  @IsIn(TRANSACTION_TYPES)
  @IsOptional()
  type?: string;

  @Type(() => Number)
  @IsInt()
  @IsOptional()
  account_id?: number;

  @Type(() => Number)
  @IsInt()
  @IsOptional()
  category_id?: number;

  @Type(() => Number)
  @IsInt()
  @IsOptional()
  tag_id?: number;

  @IsDateOnly()
  @IsOptional()
  from?: string;

  @IsDateOnly()
  @IsOptional()
  to?: string;

  @Type(() => Number)
  @IsInt()
  @IsOptional()
  min_amount?: number;

  @Type(() => Number)
  @IsInt()
  @IsOptional()
  max_amount?: number;

  @IsString()
  @IsOptional()
  q?: string;
}
