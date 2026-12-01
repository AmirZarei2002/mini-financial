import { IsIn, IsNotEmpty, IsOptional, IsString } from 'class-validator';
import { User } from './user';

export class RegisterDto {
  @IsString() @IsNotEmpty() full_name: string;
  @IsString() @IsNotEmpty() email: string;
  @IsString() @IsNotEmpty() password: string;
}

export class LoginDto {
  @IsString() @IsNotEmpty() email: string;
  @IsString() @IsNotEmpty() password: string;
}

export class UpdateProfileDto {
  @IsOptional() @IsString() @IsNotEmpty() full_name?: string;
  @IsOptional() @IsIn(User.CURRENCIES) currency?: string;
}
