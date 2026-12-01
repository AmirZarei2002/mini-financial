import { IsInt, IsNotEmpty, IsOptional, IsString } from 'class-validator';
import { IsDateOnly } from '@common/validators/is-date-only.validator';

export class UpdateGoalDto {
  @IsString()
  @IsNotEmpty()
  @IsOptional()
  name?: string;

  @IsInt()
  @IsOptional()
  target_amount?: number;

  /** `null` removes the deadline. */
  @IsDateOnly()
  @IsOptional()
  deadline?: string | null;
}
