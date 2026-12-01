import { IsIn, IsInt, IsNotEmpty, IsOptional, IsString } from 'class-validator';
import { ACCOUNT_TYPES } from '../../domain/entities/account.entity';

export class CreateAccountDto {
  @IsString()
  @IsNotEmpty()
  name: string;

  @IsIn(ACCOUNT_TYPES)
  type: string;

  @IsInt()
  @IsOptional()
  initial_balance?: number;
}
