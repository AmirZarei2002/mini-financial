import { IsIn, IsNotEmpty, IsOptional, IsString } from 'class-validator';
import { UserEntity } from '../../domain/entities/user.entity';

export class UpdateProfileDto {
  @IsString()
  @IsNotEmpty()
  @IsOptional()
  full_name?: string;

  @IsIn(UserEntity.CURRENCIES)
  @IsOptional()
  currency?: string;
}
