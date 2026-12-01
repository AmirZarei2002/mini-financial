import { Inject, Injectable } from '@nestjs/common';
import {
  ACCOUNT_REPOSITORY,
  AccountEntity,
  IAccountRepository,
} from '../../domain';
import { UpdateAccountDto } from '../dtos/update-account.dto';
import { GetAccountByIdUseCase } from './get-account-by-id.usecase';

@Injectable()
export class UpdateAccountUseCase {
  constructor(
    @Inject(ACCOUNT_REPOSITORY) private readonly accounts: IAccountRepository,
    private readonly getAccountById: GetAccountByIdUseCase,
  ) {}

  async execute(
    id: number,
    userId: number,
    dto: UpdateAccountDto,
  ): Promise<AccountEntity> {
    const account = await this.getAccountById.execute(id, userId);
    account.update({
      name: dto.name,
      type: dto.type,
      initialBalance: dto.initial_balance,
      isActive: dto.is_active,
    });
    return this.accounts.update(account);
  }
}
