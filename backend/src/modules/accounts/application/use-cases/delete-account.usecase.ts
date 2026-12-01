import { Inject, Injectable } from '@nestjs/common';
import { ACCOUNT_REPOSITORY, IAccountRepository } from '../../domain';
import { GetAccountByIdUseCase } from './get-account-by-id.usecase';

@Injectable()
export class DeleteAccountUseCase {
  constructor(
    @Inject(ACCOUNT_REPOSITORY) private readonly accounts: IAccountRepository,
    private readonly getAccountById: GetAccountByIdUseCase,
  ) {}

  async execute(id: number, userId: number): Promise<void> {
    await this.accounts.delete(await this.getAccountById.execute(id, userId));
  }
}
