import { SavingsGoalEntity } from '../entities/savings-goal.entity';

export interface IGoalRepository {
  findForUser(id: number, userId: number): Promise<SavingsGoalEntity | null>;
  findAllForUser(userId: number): Promise<SavingsGoalEntity[]>;
  create(goal: SavingsGoalEntity): Promise<SavingsGoalEntity>;
  update(goal: SavingsGoalEntity): Promise<SavingsGoalEntity>;
  delete(goal: SavingsGoalEntity): Promise<void>;
}
