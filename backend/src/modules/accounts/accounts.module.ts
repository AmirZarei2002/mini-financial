import { Module } from '@nestjs/common';
import {
  CreateAccountUseCase,
  DeleteAccountUseCase,
  GetAccountByIdUseCase,
  GetAccountsUseCase,
  UpdateAccountUseCase,
} from './application';
import { ACCOUNT_REPOSITORY } from './domain';
import { AccountController, AccountRepository } from './infrastructure';

@Module({
  controllers: [AccountController],
  providers: [
    // Repositories
    { provide: ACCOUNT_REPOSITORY, useClass: AccountRepository },

    // Use Cases
    GetAccountsUseCase,
    GetAccountByIdUseCase,
    CreateAccountUseCase,
    UpdateAccountUseCase,
    DeleteAccountUseCase,
  ],
  // Other modules (transactions, transfers, ...) use accounts through this token
  exports: [ACCOUNT_REPOSITORY],
})
export class AccountsModule {}
