import { TransactionEntity } from '../entities/transaction.entity';

/** FR5: search criteria for the transaction list. Every field is optional. */
export interface TransactionFilter {
  type?: string;
  accountId?: number;
  categoryId?: number;
  tagId?: number;
  from?: string;
  to?: string;
  minAmount?: number;
  maxAmount?: number;
  search?: string;
}

export interface ITransactionRepository {
  findForUser(id: number, userId: number): Promise<TransactionEntity | null>;
  search(
    userId: number,
    filter: TransactionFilter,
  ): Promise<TransactionEntity[]>;
  /** Creates the transaction (with its tags) when it has no id, otherwise updates it. */
  save(transaction: TransactionEntity): Promise<TransactionEntity>;
  delete(transaction: TransactionEntity): Promise<void>;
}
