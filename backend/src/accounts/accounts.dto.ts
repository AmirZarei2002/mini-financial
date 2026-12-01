import { IsBoolean, IsIn, IsInt, IsNotEmpty, IsOptional, IsString } from 'class-validator';
import { ACCOUNT_TYPES } from './account';

export class CreateAccountDto {
  @IsString() @IsNotEmpty() name: string;
  @IsIn(ACCOUNT_TYPES) type: string;
  @IsOptional() @IsInt() initial_balance?: number;
}

export class UpdateAccountDto {
  @IsOptional() @IsString() @IsNotEmpty() name?: string;
  @IsOptional() @IsIn(ACCOUNT_TYPES) type?: string;
  @IsOptional() @IsInt() initial_balance?: number;
  @IsOptional() @IsBoolean() is_active?: boolean;
}
