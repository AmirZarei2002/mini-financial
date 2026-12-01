import { Inject, Injectable, NotFoundException } from '@nestjs/common';
import {
  ACCOUNT_REPOSITORY,
  AccountEntity,
  IAccountRepository,
} from '../../domain';

@Injectable()
export class GetAccountByIdUseCase {
  constructor(
    @Inject(ACCOUNT_REPOSITORY) private readonly accounts: IAccountRepository,
  ) {}

  async execute(id: number, userId: number): Promise<AccountEntity> {
    const account = await this.accounts.findForUser(id, userId);
    if (!account) throw new NotFoundException('حساب پیدا نشد');
    return account;
  }
}
