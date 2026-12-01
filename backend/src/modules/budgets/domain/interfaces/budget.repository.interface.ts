import { BudgetEntity } from '../entities/budget.entity';

export interface IBudgetRepository {
  findForUser(id: number, userId: number): Promise<BudgetEntity | null>;
  /** All budgets, or only those whose period contains `activeOn`. */
  findAllForUser(userId: number, activeOn?: string): Promise<BudgetEntity[]>;
  /** Budgets of one category whose period contains the date. */
  findForCategoryOn(
    userId: number,
    categoryId: number,
    date: string,
  ): Promise<BudgetEntity[]>;
  create(budget: BudgetEntity): Promise<BudgetEntity>;
  update(budget: BudgetEntity): Promise<BudgetEntity>;
  delete(budget: BudgetEntity): Promise<void>;
}
