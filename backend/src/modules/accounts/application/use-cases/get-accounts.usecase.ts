import { Inject, Injectable } from '@nestjs/common';
import {
  ACCOUNT_REPOSITORY,
  AccountEntity,
  IAccountRepository,
} from '../../domain';

/** UC6 View Balance: all accounts of the user with their current balance. */
@Injectable()
export class GetAccountsUseCase {
  constructor(
    @Inject(ACCOUNT_REPOSITORY) private readonly accounts: IAccountRepository,
  ) {}

  execute(userId: number): Promise<AccountEntity[]> {
    return this.accounts.findAllForUser(userId);
  }
}
