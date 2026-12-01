import { IsInt, IsOptional, IsString } from 'class-validator';
import { IsDateOnly } from '../common/validation';

export class CreateTransferDto {
  @IsInt() from_account_id: number;
  @IsInt() to_account_id: number;
  @IsInt() amount: number;
  @IsDateOnly() date: string;
  @IsOptional() @IsString() description?: string | null;
}
