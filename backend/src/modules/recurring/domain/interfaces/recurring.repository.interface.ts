import type { TransactionEntity } from '@modules/transactions/domain/entities/transaction.entity';
import { RecurringTransactionEntity } from '../entities/recurring-transaction.entity';

export interface IRecurringRepository {
  findForUser(
    id: number,
    userId: number,
  ): Promise<RecurringTransactionEntity | null>;
  findAllForUser(userId: number): Promise<RecurringTransactionEntity[]>;
  findDueForUser(
    userId: number,
    today: string,
  ): Promise<RecurringTransactionEntity[]>;
  create(item: RecurringTransactionEntity): Promise<RecurringTransactionEntity>;
  update(item: RecurringTransactionEntity): Promise<RecurringTransactionEntity>;
  delete(item: RecurringTransactionEntity): Promise<void>;
  /**
   * Saves the moved schedule and the transaction it produced together, in one
   * database transaction. Returns the new transaction id.
   */
  saveRun(
    item: RecurringTransactionEntity,
    created: TransactionEntity,
  ): Promise<number>;
}
