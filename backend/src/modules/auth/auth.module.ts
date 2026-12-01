import { Module } from '@nestjs/common';
import { APP_GUARD } from '@nestjs/core';
import {
  AuthTokenService,
  GetProfileUseCase,
  LoginUseCase,
  LogoutUseCase,
  RegisterUseCase,
  UpdateProfileUseCase,
} from './application';
import { API_TOKEN_REPOSITORY, USER_REPOSITORY } from './domain';
import {
  ApiTokenRepository,
  AuthController,
  AuthGuard,
  UserRepository,
} from './infrastructure';

@Module({
  controllers: [AuthController],
  providers: [
    // Repositories
    { provide: USER_REPOSITORY, useClass: UserRepository },
    { provide: API_TOKEN_REPOSITORY, useClass: ApiTokenRepository },

    // Services
    AuthTokenService,

    // Use Cases
    RegisterUseCase,
    LoginUseCase,
    LogoutUseCase,
    GetProfileUseCase,
    UpdateProfileUseCase,

    // Every route needs a login unless it is marked @Public()
    { provide: APP_GUARD, useClass: AuthGuard },
  ],
  exports: [AuthTokenService],
})
export class AuthModule {}
