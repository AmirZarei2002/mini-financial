import { IsIn, IsNotEmpty, IsOptional, IsString } from 'class-validator';
import { TRANSACTION_TYPES } from '@common/constants/transaction-types.constant';

export class CreateCategoryDto {
  @IsString()
  @IsNotEmpty()
  name: string;

  @IsIn(TRANSACTION_TYPES)
  type: string;

  @IsString()
  @IsOptional()
  color?: string | null;
}
