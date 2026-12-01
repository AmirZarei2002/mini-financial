import { Injectable } from '@nestjs/common';
import { Database } from '../database/database';
import { Transfer } from './transfer';

@Injectable()
export class TransfersRepository {
  constructor(private readonly db: Database) {}

  findForUser(id: number, userId: number): Transfer | null {
    const row = this.db.get('SELECT * FROM transfers WHERE id = ? AND user_id = ?', id, userId);
    return row ? this.hydrate(row) : null;
  }

  allForUser(userId: number): Transfer[] {
    return this.db.all('SELECT * FROM transfers WHERE user_id = ? ORDER BY occurred_on DESC, id DESC', userId).map((r) => this.hydrate(r));
  }

  save(t: Transfer): Transfer {
    const id = this.db.run(
      'INSERT INTO transfers (user_id, from_account_id, to_account_id, amount, occurred_on, description) VALUES (?, ?, ?, ?, ?, ?)',
      t.userId, t.fromAccountId, t.toAccountId, t.amount, t.date, t.description,
    );
    return this.findForUser(id, t.userId)!;
  }

  delete(t: Transfer): void {
    this.db.run('DELETE FROM transfers WHERE id = ? AND user_id = ?', t.id, t.userId);
  }

  private hydrate(r: Record<string, any>): Transfer {
    return new Transfer(r.id, r.user_id, r.from_account_id, r.to_account_id, r.amount, r.occurred_on, r.description, r.created_at);
  }
}
