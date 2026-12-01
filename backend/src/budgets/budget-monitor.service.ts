import { Injectable } from '@nestjs/common';
import { Transaction } from '../transactions/transaction';
import { BudgetsRepository } from './budgets.repository';

/** GRASP High Cohesion: one job, budget alerts (FR7, R6). Each Budget decides for itself whether it is over. */
@Injectable()
export class BudgetMonitor {
  constructor(private readonly budgets: BudgetsRepository) {}

  /** Alert messages caused by this expense. */
  alertsFor(transaction: Transaction): string[] {
    if (!transaction.isExpense()) return [];
    return this.budgets
      .forCategoryOn(transaction.userId, transaction.categoryId, transaction.date)
      .filter((budget) => budget.isOverBudget())
      .map((budget) => budget.alertMessage()!);
  }
}
