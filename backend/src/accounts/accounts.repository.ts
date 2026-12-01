import { Injectable } from '@nestjs/common';
import { Database } from '../database/database';
import { Account } from './account';

const SELECT = `
  SELECT a.*,
    COALESCE((SELECT SUM(amount) FROM transactions t WHERE t.account_id = a.id AND t.type = 'income'), 0)  AS total_income,
    COALESCE((SELECT SUM(amount) FROM transactions t WHERE t.account_id = a.id AND t.type = 'expense'), 0) AS total_expense,
    COALESCE((SELECT SUM(amount) FROM transfers f WHERE f.to_account_id = a.id), 0)   AS transfers_in,
    COALESCE((SELECT SUM(amount) FROM transfers f WHERE f.from_account_id = a.id), 0) AS transfers_out
  FROM accounts a`;

@Injectable()
export class AccountsRepository {
  constructor(private readonly db: Database) {}

  /** R1: every lookup is scoped to the owner. */
  findForUser(id: number, userId: number): Account | null {
    const row = this.db.get(`${SELECT} WHERE a.id = ? AND a.user_id = ?`, id, userId);
    return row ? this.hydrate(row) : null;
  }

  allForUser(userId: number): Account[] {
    return this.db.all(`${SELECT} WHERE a.user_id = ? ORDER BY a.id`, userId).map((r) => this.hydrate(r));
  }

  save(a: Account): Account {
    if (a.id === null) {
      const id = this.db.run('INSERT INTO accounts (user_id, name, type, initial_balance, is_active) VALUES (?, ?, ?, ?, ?)', a.userId, a.name, a.type, a.initialBalance, Number(a.isActive));
      return this.findForUser(id, a.userId)!;
    }
    this.db.run('UPDATE accounts SET name = ?, type = ?, initial_balance = ?, is_active = ? WHERE id = ? AND user_id = ?', a.name, a.type, a.initialBalance, Number(a.isActive), a.id, a.userId);
    return this.findForUser(a.id, a.userId)!;
  }

  delete(a: Account): void {
    this.db.run('DELETE FROM accounts WHERE id = ? AND user_id = ?', a.id, a.userId);
  }

  private hydrate(r: Record<string, any>): Account {
    const account = new Account(r.id, r.user_id, r.name, r.type, r.initial_balance, Boolean(r.is_active), r.created_at);
    account.totalIncome = r.total_income;
    account.totalExpense = r.total_expense;
    account.transfersIn = r.transfers_in;
    account.transfersOut = r.transfers_out;
    return account;
  }
}
