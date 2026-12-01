import { IsNotEmpty, IsOptional, IsString } from 'class-validator';

export class UpdateCategoryDto {
  @IsString()
  @IsNotEmpty()
  @IsOptional()
  name?: string;

  /** `null` removes the color. */
  @IsString()
  @IsOptional()
  color?: string | null;
}
