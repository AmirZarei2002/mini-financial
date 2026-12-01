import { Module } from '@nestjs/common';
import { APP_GUARD } from '@nestjs/core';
import { AuthController } from './auth.controller';
import { AuthGuard } from './auth.guard';
import { AuthService } from './auth.service';
import { TokensRepository } from './tokens.repository';
import { UsersRepository } from './users.repository';

@Module({
  controllers: [AuthController],
  providers: [UsersRepository, TokensRepository, AuthService, { provide: APP_GUARD, useClass: AuthGuard }],
  exports: [AuthService, TokensRepository],
})
export class AuthModule {}
