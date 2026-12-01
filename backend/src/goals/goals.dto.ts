import { IsInt, IsNotEmpty, IsOptional, IsString } from 'class-validator';
import { IsDateOnly } from '../common/validation';

export class CreateGoalDto {
  @IsString() @IsNotEmpty() name: string;
  @IsInt() target_amount: number;
  @IsOptional() @IsInt() saved_amount?: number;
  @IsOptional() @IsDateOnly() deadline?: string | null;
}

export class UpdateGoalDto {
  @IsOptional() @IsString() @IsNotEmpty() name?: string;
  @IsOptional() @IsInt() target_amount?: number;
  /** `null` removes the deadline. */
  @IsOptional() @IsDateOnly() deadline?: string | null;
}

export class DepositDto {
  @IsInt() amount: number;
}
