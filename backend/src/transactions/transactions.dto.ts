import { Type } from 'class-transformer';
import { IsArray, IsIn, IsInt, IsOptional, IsString } from 'class-validator';
import { TRANSACTION_TYPES } from '../categories/category';
import { IsDateOnly } from '../common/validation';

export class CreateTransactionDto {
  @IsInt() account_id: number;
  @IsInt() category_id: number;
  @IsIn(TRANSACTION_TYPES) type: string;
  @IsInt() amount: number;
  @IsDateOnly() date: string;
  @IsOptional() @IsString() description?: string | null;
  @IsOptional() @IsArray() @IsInt({ each: true }) tag_ids?: number[];
}

export class UpdateTransactionDto {
  @IsOptional() @IsInt() account_id?: number;
  @IsOptional() @IsInt() category_id?: number;
  @IsOptional() @IsIn(TRANSACTION_TYPES) type?: string;
  @IsOptional() @IsInt() amount?: number;
  @IsOptional() @IsDateOnly() date?: string;
  /** `null` clears the description. */
  @IsOptional() @IsString() description?: string | null;
  @IsOptional() @IsArray() @IsInt({ each: true }) tag_ids?: number[];
}

/** FR5 filters: GET /api/transactions?category_id=9&from=2026-10-01&min_amount=100000 */
export class TransactionQueryDto {
  @IsOptional() @IsIn(TRANSACTION_TYPES) type?: string;
  @IsOptional() @Type(() => Number) @IsInt() account_id?: number;
  @IsOptional() @Type(() => Number) @IsInt() category_id?: number;
  @IsOptional() @Type(() => Number) @IsInt() tag_id?: number;
  @IsOptional() @IsDateOnly() from?: string;
  @IsOptional() @IsDateOnly() to?: string;
  @IsOptional() @Type(() => Number) @IsInt() min_amount?: number;
  @IsOptional() @Type(() => Number) @IsInt() max_amount?: number;
  @IsOptional() @IsString() q?: string;
}
