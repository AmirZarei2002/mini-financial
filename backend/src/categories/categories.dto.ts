import { IsIn, IsNotEmpty, IsOptional, IsString } from 'class-validator';
import { TRANSACTION_TYPES } from './category';

export class CreateCategoryDto {
  @IsString() @IsNotEmpty() name: string;
  @IsIn(TRANSACTION_TYPES) type: string;
  @IsOptional() @IsString() color?: string | null;
}

export class UpdateCategoryDto {
  @IsOptional() @IsString() @IsNotEmpty() name?: string;
  /** `null` removes the color. */
  @IsOptional() @IsString() color?: string | null;
}

export class CategoryQueryDto {
  @IsOptional() @IsIn(TRANSACTION_TYPES) type?: string;
}
