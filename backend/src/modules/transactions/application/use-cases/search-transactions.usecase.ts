import { Inject, Injectable } from '@nestjs/common';
import {
  ITransactionRepository,
  TRANSACTION_REPOSITORY,
  TransactionEntity,
} from '../../domain';
import { TransactionQueryDto } from '../dtos/transaction-query.dto';

/** UC11 Search and Filter Transactions (FR5). */
@Injectable()
export class SearchTransactionsUseCase {
  constructor(
    @Inject(TRANSACTION_REPOSITORY)
    private readonly transactions: ITransactionRepository,
  ) {}

  execute(
    userId: number,
    q: TransactionQueryDto,
  ): Promise<TransactionEntity[]> {
    return this.transactions.search(userId, {
      type: q.type,
      accountId: q.account_id,
      categoryId: q.category_id,
      tagId: q.tag_id,
      from: q.from,
      to: q.to,
      minAmount: q.min_amount,
      maxAmount: q.max_amount,
      search: q.q,
    });
  }
}
