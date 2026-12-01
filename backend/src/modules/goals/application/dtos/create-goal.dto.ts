import { IsInt, IsNotEmpty, IsOptional, IsString } from 'class-validator';
import { IsDateOnly } from '@common/validators/is-date-only.validator';

export class CreateGoalDto {
  @IsString()
  @IsNotEmpty()
  name: string;

  @IsInt()
  target_amount: number;

  @IsInt()
  @IsOptional()
  saved_amount?: number;

  @IsDateOnly()
  @IsOptional()
  deadline?: string | null;
}
