import { Inject, Injectable } from '@nestjs/common';
import { addDays } from '@common/utils/date.util';
import { ClockService } from '@shared/services/clock.service';
import {
  ACCOUNT_REPOSITORY,
  IAccountRepository,
} from '@modules/accounts/domain';
import { BUDGET_REPOSITORY, IBudgetRepository } from '@modules/budgets/domain';
import { GOAL_REPOSITORY, IGoalRepository } from '@modules/goals/domain';
import {
  IRecurringRepository,
  RECURRING_REPOSITORY,
} from '@modules/recurring/domain';
import { GetMonthlyReportUseCase } from './get-monthly-report.usecase';

/** FR9 dashboard. GRASP High Cohesion: it gathers data from each expert and does no math itself. */
@Injectable()
export class GetDashboardUseCase {
  constructor(
    @Inject(ACCOUNT_REPOSITORY) private readonly accounts: IAccountRepository,
    @Inject(BUDGET_REPOSITORY) private readonly budgets: IBudgetRepository,
    @Inject(GOAL_REPOSITORY) private readonly goals: IGoalRepository,
    @Inject(RECURRING_REPOSITORY)
    private readonly recurring: IRecurringRepository,
    private readonly getMonthlyReport: GetMonthlyReportUseCase,
    private readonly clock: ClockService,
  ) {}

  async execute(userId: number) {
    const today = this.clock.today();
    const upcomingLimit = addDays(today, 7);
    const [accounts, budgets, goals, recurring, thisMonth] = await Promise.all([
      this.accounts.findAllForUser(userId),
      this.budgets.findAllForUser(userId, today),
      this.goals.findAllForUser(userId),
      this.recurring.findAllForUser(userId),
      this.getMonthlyReport.execute(userId, today.slice(0, 7)),
    ]);

    return {
      month: thisMonth.month,
      total_balance: accounts.reduce((s, a) => s + a.getCurrentBalance(), 0),
      accounts,
      this_month: thisMonth,
      budgets,
      budget_alerts: budgets
        .map((b) => b.alertMessage())
        .filter((m): m is string => m !== null),
      savings_goals: goals,
      upcoming_recurring: recurring.filter(
        (r) => r.isActive && r.nextRunOn <= upcomingLimit,
      ),
    };
  }
}
