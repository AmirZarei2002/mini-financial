import { Inject, Injectable } from '@nestjs/common';
import type { TransactionEntity } from '@modules/transactions/domain/entities/transaction.entity';
import { BUDGET_REPOSITORY, IBudgetRepository } from '../../domain';

/** GRASP High Cohesion: one job, budget alerts (FR7, R6). Each budget decides for itself whether it is over. */
@Injectable()
export class BudgetMonitor {
  constructor(
    @Inject(BUDGET_REPOSITORY) private readonly budgets: IBudgetRepository,
  ) {}

  /** Alert messages caused by this expense. */
  async alertsFor(transaction: TransactionEntity): Promise<string[]> {
    if (!transaction.isExpense()) return [];
    const budgets = await this.budgets.findForCategoryOn(
      transaction.userId,
      transaction.categoryId,
      transaction.date,
    );
    return budgets
      .filter((budget) => budget.isOverBudget())
      .map((budget) => budget.alertMessage()!);
  }
}
