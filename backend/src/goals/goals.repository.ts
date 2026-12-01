import { Injectable } from '@nestjs/common';
import { Database } from '../database/database';
import { SavingsGoal } from './savings-goal';

@Injectable()
export class GoalsRepository {
  constructor(private readonly db: Database) {}

  findForUser(id: number, userId: number): SavingsGoal | null {
    return this.many('WHERE id = ? AND user_id = ?', id, userId)[0] ?? null;
  }

  allForUser(userId: number): SavingsGoal[] {
    return this.many('WHERE user_id = ? ORDER BY is_achieved, deadline IS NULL, deadline, id', userId);
  }

  save(g: SavingsGoal): SavingsGoal {
    const values = [g.name, g.targetAmount, g.savedAmount, g.deadline, Number(g.isAchieved)];
    if (g.id === null) {
      g.id = this.db.run('INSERT INTO savings_goals (name, target_amount, saved_amount, deadline, is_achieved, user_id) VALUES (?, ?, ?, ?, ?, ?)', ...values, g.userId);
    } else {
      this.db.run('UPDATE savings_goals SET name = ?, target_amount = ?, saved_amount = ?, deadline = ?, is_achieved = ? WHERE id = ? AND user_id = ?', ...values, g.id, g.userId);
    }
    return g;
  }

  delete(g: SavingsGoal): void {
    this.db.run('DELETE FROM savings_goals WHERE id = ? AND user_id = ?', g.id, g.userId);
  }

  private many(where: string, ...params: (string | number)[]): SavingsGoal[] {
    return this.db
      .all(`SELECT * FROM savings_goals ${where}`, ...params)
      .map((r) => new SavingsGoal(r.id, r.user_id, r.name, r.target_amount, r.saved_amount, r.deadline, Boolean(r.is_achieved), r.created_at));
  }
}
