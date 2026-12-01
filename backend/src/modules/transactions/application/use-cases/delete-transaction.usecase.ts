import { Inject, Injectable } from '@nestjs/common';
import { ITransactionRepository, TRANSACTION_REPOSITORY } from '../../domain';
import { GetTransactionByIdUseCase } from './get-transaction-by-id.usecase';

@Injectable()
export class DeleteTransactionUseCase {
  constructor(
    @Inject(TRANSACTION_REPOSITORY)
    private readonly transactions: ITransactionRepository,
    private readonly getTransactionById: GetTransactionByIdUseCase,
  ) {}

  async execute(id: number, userId: number): Promise<void> {
    await this.transactions.delete(
      await this.getTransactionById.execute(id, userId),
    );
  }
}
