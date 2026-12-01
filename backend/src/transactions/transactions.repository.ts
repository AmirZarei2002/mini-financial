import { Injectable } from '@nestjs/common';
import { Database } from '../database/database';
import { Transaction } from './transaction';
import { TransactionFilter } from './transaction-filter';

const SELECT = `
  SELECT t.*, a.name AS account_name, c.name AS category_name,
         (SELECT GROUP_CONCAT(tag_id) FROM transaction_tags tt WHERE tt.transaction_id = t.id) AS tag_ids
  FROM transactions t
  JOIN accounts a ON a.id = t.account_id
  LEFT JOIN categories c ON c.id = t.category_id`;

@Injectable()
export class TransactionsRepository {
  constructor(private readonly db: Database) {}

  findForUser(id: number, userId: number): Transaction | null {
    const row = this.db.get(`${SELECT} WHERE t.id = ? AND t.user_id = ?`, id, userId);
    return row ? this.hydrate(row) : null;
  }

  search(userId: number, f: TransactionFilter): Transaction[] {
    const conditions: [string, string, string | number | undefined][] = [
      ['type', 't.type = @type', f.type],
      ['account', 't.account_id = @account', f.accountId],
      ['category', 't.category_id = @category', f.categoryId],
      ['tag', 'EXISTS (SELECT 1 FROM transaction_tags x WHERE x.transaction_id = t.id AND x.tag_id = @tag)', f.tagId],
      ['from', 't.occurred_on >= @from', f.from],
      ['to', 't.occurred_on <= @to', f.to],
      ['min', 't.amount >= @min', f.minAmount],
      ['max', 't.amount <= @max', f.maxAmount],
      ['q', 't.description LIKE @q', f.search === undefined ? undefined : `%${f.search}%`],
    ];
    const where = ['t.user_id = @user'];
    const params: Record<string, string | number> = { user: userId };
    for (const [name, sql, value] of conditions) {
      if (value !== undefined) {
        where.push(sql);
        params[name] = value;
      }
    }
    return this.db.allNamed(`${SELECT} WHERE ${where.join(' AND ')} ORDER BY t.occurred_on DESC, t.id DESC`, params).map((r) => this.hydrate(r));
  }

  forPeriod(userId: number, from: string, to: string): Transaction[] {
    return this.search(userId, { from, to });
  }

  save(t: Transaction): Transaction {
    return this.db.transaction(() => {
      if (t.id === null) {
        t.id = this.db.run(
          'INSERT INTO transactions (user_id, account_id, category_id, type, amount, occurred_on, description) VALUES (?, ?, ?, ?, ?, ?, ?)',
          t.userId, t.accountId, t.categoryId, t.type, t.amount, t.date, t.description,
        );
      } else {
        this.db.run(
          'UPDATE transactions SET account_id = ?, category_id = ?, type = ?, amount = ?, occurred_on = ?, description = ? WHERE id = ? AND user_id = ?',
          t.accountId, t.categoryId, t.type, t.amount, t.date, t.description, t.id, t.userId,
        );
      }
      this.db.run('DELETE FROM transaction_tags WHERE transaction_id = ?', t.id);
      for (const tagId of t.tagIds) this.db.run('INSERT INTO transaction_tags (transaction_id, tag_id) VALUES (?, ?)', t.id, tagId);
      return this.findForUser(t.id, t.userId)!;
    });
  }

  delete(t: Transaction): void {
    this.db.run('DELETE FROM transactions WHERE id = ? AND user_id = ?', t.id, t.userId);
  }

  private hydrate(r: Record<string, any>): Transaction {
    const t = new Transaction(r.id, r.user_id, r.account_id, r.category_id, r.type, r.amount, r.occurred_on, r.description, r.created_at);
    t.accountName = r.account_name;
    t.categoryName = r.category_name;
    t.tagIds = r.tag_ids ? String(r.tag_ids).split(',').map(Number).sort((a, b) => a - b) : [];
    return t;
  }
}
