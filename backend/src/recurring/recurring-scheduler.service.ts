import { Injectable } from '@nestjs/common';
import { Database } from '../database/database';
import { Transaction } from '../transactions/transaction';
import { TransactionsRepository } from '../transactions/transactions.repository';
import { RecurringTransaction } from './recurring-transaction';
import { RecurringRepository } from './recurring.repository';

/** GRASP High Cohesion: only turns due recurring transactions into real ones (FR10, UC12). */
@Injectable()
export class RecurringScheduler {
  constructor(
    private readonly recurring: RecurringRepository,
    private readonly transactions: TransactionsRepository,
    private readonly db: Database,
  ) {}

  /** Runs one occurrence and saves the new transaction and the moved schedule together. */
  runOnce(item: RecurringTransaction): Transaction {
    return this.db.transaction(() => {
      const transaction = item.run(); // Creator: the recurring item builds the Transaction
      this.recurring.save(item);
      return this.transactions.save(transaction);
    });
  }

  /** Catches up every due item, including missed periods (e.g. two months of rent). */
  runDue(userId: number, today: string): Transaction[] {
    const created: Transaction[] = [];
    for (const item of this.recurring.dueForUser(userId, today)) {
      while (item.isDue(today)) created.push(this.runOnce(item));
    }
    return created;
  }
}
