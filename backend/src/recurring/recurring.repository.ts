import { Injectable } from '@nestjs/common';
import { Database } from '../database/database';
import { RecurringTransaction } from './recurring-transaction';

@Injectable()
export class RecurringRepository {
  constructor(private readonly db: Database) {}

  findForUser(id: number, userId: number): RecurringTransaction | null {
    return this.many('WHERE id = ? AND user_id = ?', id, userId)[0] ?? null;
  }

  allForUser(userId: number): RecurringTransaction[] {
    return this.many('WHERE user_id = ? ORDER BY next_run_on, id', userId);
  }

  dueForUser(userId: number, today: string): RecurringTransaction[] {
    return this.many('WHERE user_id = ? AND is_active = 1 AND next_run_on <= ? ORDER BY next_run_on, id', userId, today);
  }

  save(r: RecurringTransaction): RecurringTransaction {
    const values = [r.accountId, r.categoryId, r.type, r.amount, r.frequency, r.startOn, r.endOn, r.nextRunOn, r.description, Number(r.isActive)];
    if (r.id === null) {
      r.id = this.db.run(
        `INSERT INTO recurring_transactions (account_id, category_id, type, amount, frequency, start_on, end_on, next_run_on, description, is_active, user_id)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        ...values, r.userId,
      );
    } else {
      this.db.run(
        `UPDATE recurring_transactions SET account_id = ?, category_id = ?, type = ?, amount = ?, frequency = ?, start_on = ?, end_on = ?,
         next_run_on = ?, description = ?, is_active = ? WHERE id = ? AND user_id = ?`,
        ...values, r.id, r.userId,
      );
    }
    return r;
  }

  delete(r: RecurringTransaction): void {
    this.db.run('DELETE FROM recurring_transactions WHERE id = ? AND user_id = ?', r.id, r.userId);
  }

  private many(where: string, ...params: (string | number)[]): RecurringTransaction[] {
    return this.db
      .all(`SELECT * FROM recurring_transactions ${where}`, ...params)
      .map((r) => new RecurringTransaction(r.id, r.user_id, r.account_id, r.category_id, r.type, r.amount, r.frequency, r.start_on, r.end_on, r.next_run_on, r.description, Boolean(r.is_active), r.created_at));
  }
}
