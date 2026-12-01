import { IsIn, IsOptional } from 'class-validator';
import { TRANSACTION_TYPES } from '@common/constants/transaction-types.constant';

export class CategoryQueryDto {
  @IsIn(TRANSACTION_TYPES)
  @IsOptional()
  type?: string;
}
