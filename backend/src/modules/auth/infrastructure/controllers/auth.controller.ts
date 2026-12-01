import { Body, Controller, Get, HttpCode, Post, Put } from '@nestjs/common';
import { BearerToken, UserId } from '@common/decorators/current-user.decorator';
import { Public } from '@common/decorators/public.decorator';
import {
  GetProfileUseCase,
  LoginDto,
  LoginUseCase,
  LogoutUseCase,
  RegisterDto,
  RegisterUseCase,
  UpdateProfileDto,
  UpdateProfileUseCase,
} from '@modules/auth/application';

@Controller()
export class AuthController {
  constructor(
    private readonly registerUseCase: RegisterUseCase,
    private readonly loginUseCase: LoginUseCase,
    private readonly logoutUseCase: LogoutUseCase,
    private readonly getProfileUseCase: GetProfileUseCase,
    private readonly updateProfileUseCase: UpdateProfileUseCase,
  ) {}

  @Public()
  @Post('auth/register')
  register(@Body() dto: RegisterDto) {
    return this.registerUseCase.execute(dto);
  }

  @Public()
  @Post('auth/login')
  @HttpCode(200)
  login(@Body() dto: LoginDto) {
    return this.loginUseCase.execute(dto);
  }

  @Post('auth/logout')
  @HttpCode(204)
  logout(@BearerToken() token: string) {
    return this.logoutUseCase.execute(token);
  }

  @Get('me')
  me(@UserId() userId: number) {
    return this.getProfileUseCase.execute(userId);
  }

  @Put('me')
  updateProfile(@UserId() userId: number, @Body() dto: UpdateProfileDto) {
    return this.updateProfileUseCase.execute(userId, dto);
  }
}
