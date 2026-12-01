import { Body, Controller, Get, HttpCode, Post, Put } from '@nestjs/common';
import { ApiError } from '../common/api-exception.filter';
import { BearerToken, Public, UserId } from '../common/auth.decorators';
import { LoginDto, RegisterDto, UpdateProfileDto } from './auth.dto';
import { AuthService } from './auth.service';
import { User } from './user';
import { UsersRepository } from './users.repository';

/** GRASP Controller for UC1/UC2: register, login, logout, profile (FR1). */
@Controller('api')
export class AuthController {
  constructor(
    private readonly auth: AuthService,
    private readonly users: UsersRepository,
  ) {}

  @Public()
  @Post('auth/register')
  register(@Body() dto: RegisterDto) {
    const user = this.auth.register(dto.full_name, dto.email, dto.password);
    return { token: this.auth.issueToken(user), user };
  }

  @Public()
  @Post('auth/login')
  @HttpCode(200)
  login(@Body() dto: LoginDto) {
    return this.auth.login(dto.email, dto.password);
  }

  @Post('auth/logout')
  @HttpCode(204)
  logout(@BearerToken() token: string): void {
    this.auth.logout(token);
  }

  @Get('me')
  me(@UserId() userId: number): User {
    return this.currentUser(userId);
  }

  @Put('me')
  updateProfile(@UserId() userId: number, @Body() dto: UpdateProfileDto): User {
    const user = this.currentUser(userId);
    user.updateProfile(dto.full_name, dto.currency);
    return this.users.save(user);
  }

  private currentUser(userId: number): User {
    const user = this.users.find(userId);
    if (!user) throw ApiError.unauthorized();
    return user;
  }
}
