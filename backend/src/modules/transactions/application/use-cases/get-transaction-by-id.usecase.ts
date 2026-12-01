import { Inject, Injectable, NotFoundException } from '@nestjs/common';
import {
  ITransactionRepository,
  TRANSACTION_REPOSITORY,
  TransactionEntity,
} from '../../domain';

@Injectable()
export class GetTransactionByIdUseCase {
  constructor(
    @Inject(TRANSACTION_REPOSITORY)
    private readonly transactions: ITransactionRepository,
  ) {}

  async execute(id: number, userId: number): Promise<TransactionEntity> {
    const transaction = await this.transactions.findForUser(id, userId);
    if (!transaction) throw new NotFoundException('تراکنش پیدا نشد');
    return transaction;
  }
}
