import { Inject, Injectable } from '@nestjs/common';
import {
  ACCOUNT_REPOSITORY,
  AccountEntity,
  AccountType,
  IAccountRepository,
} from '../../domain';
import { CreateAccountDto } from '../dtos/create-account.dto';

/** UC3 Manage Accounts (FR2). */
@Injectable()
export class CreateAccountUseCase {
  constructor(
    @Inject(ACCOUNT_REPOSITORY) private readonly accounts: IAccountRepository,
  ) {}

  execute(userId: number, dto: CreateAccountDto): Promise<AccountEntity> {
    const account = new AccountEntity(
      null,
      userId,
      dto.name,
      dto.type as AccountType,
      dto.initial_balance ?? 0,
    );
    return this.accounts.create(account);
  }
}
