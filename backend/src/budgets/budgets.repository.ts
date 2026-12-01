import { Injectable } from '@nestjs/common';
import { Database } from '../database/database';
import { Budget } from './budget';

const SELECT = `
  SELECT b.*, c.name AS category_name,
    COALESCE((SELECT SUM(t.amount) FROM transactions t
              WHERE t.user_id = b.user_id AND t.category_id = b.category_id AND t.type = 'expense'
                AND t.occurred_on BETWEEN b.period_start AND b.period_end), 0) AS spent
  FROM budgets b
  JOIN categories c ON c.id = b.category_id`;

@Injectable()
export class BudgetsRepository {
  constructor(private readonly db: Database) {}

  findForUser(id: number, userId: number): Budget | null {
    return this.many(' WHERE b.id = ? AND b.user_id = ?', id, userId)[0] ?? null;
  }

  allForUser(userId: number, activeOn?: string): Budget[] {
    return activeOn
      ? this.many(' WHERE b.user_id = ? AND ? BETWEEN b.period_start AND b.period_end ORDER BY b.id', userId, activeOn)
      : this.many(' WHERE b.user_id = ? ORDER BY b.period_start DESC, b.id', userId);
  }

  /** Budgets of one category whose period contains the date. */
  forCategoryOn(userId: number, categoryId: number, date: string): Budget[] {
    return this.many(' WHERE b.user_id = ? AND b.category_id = ? AND ? BETWEEN b.period_start AND b.period_end', userId, categoryId, date);
  }

  save(b: Budget): Budget {
    if (b.id === null) {
      b.id = this.db.run('INSERT INTO budgets (user_id, category_id, amount, period_start, period_end) VALUES (?, ?, ?, ?, ?)', b.userId, b.categoryId, b.amount, b.periodStart, b.periodEnd);
    } else {
      this.db.run('UPDATE budgets SET amount = ?, period_start = ?, period_end = ? WHERE id = ? AND user_id = ?', b.amount, b.periodStart, b.periodEnd, b.id, b.userId);
    }
    return this.findForUser(b.id, b.userId)!;
  }

  delete(b: Budget): void {
    this.db.run('DELETE FROM budgets WHERE id = ? AND user_id = ?', b.id, b.userId);
  }

  private many(where: string, ...params: (string | number)[]): Budget[] {
    return this.db.all(SELECT + where, ...params).map((r) => {
      const b = new Budget(r.id, r.user_id, r.category_id, r.amount, r.period_start, r.period_end, r.created_at);
      b.spent = r.spent;
      b.categoryName = r.category_name;
      return b;
    });
  }
}
