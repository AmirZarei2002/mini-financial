import { Inject, Injectable } from '@nestjs/common';
import {
  ITransactionRepository,
  TRANSACTION_REPOSITORY,
  TransactionEntity,
} from '@modules/transactions/domain';
import {
  IRecurringRepository,
  RECURRING_REPOSITORY,
  RecurringTransactionEntity,
} from '../../domain';

/** GRASP High Cohesion: only turns due recurring transactions into real ones (FR10, UC12). */
@Injectable()
export class RecurringScheduler {
  constructor(
    @Inject(RECURRING_REPOSITORY)
    private readonly recurring: IRecurringRepository,
    @Inject(TRANSACTION_REPOSITORY)
    private readonly transactions: ITransactionRepository,
  ) {}

  /** Runs one occurrence; the new transaction and the moved schedule are saved together. */
  async runOnce(item: RecurringTransactionEntity): Promise<TransactionEntity> {
    const created = item.run(); // Creator: the recurring item builds the Transaction
    const id = await this.recurring.saveRun(item, created);
    return (await this.transactions.findForUser(id, item.userId))!;
  }

  /** Catches up every due item, including missed periods (e.g. two months of rent). */
  async runDue(userId: number, today: string): Promise<TransactionEntity[]> {
    const created: TransactionEntity[] = [];
    for (const item of await this.recurring.findDueForUser(userId, today)) {
      while (item.isDue(today)) created.push(await this.runOnce(item));
    }
    return created;
  }
}
