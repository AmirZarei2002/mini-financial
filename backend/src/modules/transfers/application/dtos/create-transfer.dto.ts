import { IsInt, IsOptional, IsString } from 'class-validator';
import { IsDateOnly } from '@common/validators/is-date-only.validator';

export class CreateTransferDto {
  @IsInt()
  from_account_id: number;

  @IsInt()
  to_account_id: number;

  @IsInt()
  amount: number;

  @IsDateOnly()
  date: string;

  @IsString()
  @IsOptional()
  description?: string | null;
}
