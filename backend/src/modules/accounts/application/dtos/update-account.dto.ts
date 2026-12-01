import {
  IsBoolean,
  IsIn,
  IsInt,
  IsNotEmpty,
  IsOptional,
  IsString,
} from 'class-validator';
import { ACCOUNT_TYPES } from '../../domain/entities/account.entity';

export class UpdateAccountDto {
  @IsString()
  @IsNotEmpty()
  @IsOptional()
  name?: string;

  @IsIn(ACCOUNT_TYPES)
  @IsOptional()
  type?: string;

  @IsInt()
  @IsOptional()
  initial_balance?: number;

  @IsBoolean()
  @IsOptional()
  is_active?: boolean;
}
