import { Injectable } from '@nestjs/common';
import { AccountsRepository } from '../accounts/accounts.repository';
import { BudgetsRepository } from '../budgets/budgets.repository';
import { addDays, lastDayOfMonth } from '../common/rules';
import { GoalsRepository } from '../goals/goals.repository';
import { RecurringRepository } from '../recurring/recurring.repository';
import { TransactionsRepository } from '../transactions/transactions.repository';
import { Report } from './report';

/** GRASP High Cohesion: gathers the dashboard (FR9). It asks each expert, and does no math itself. */
@Injectable()
export class DashboardService {
  constructor(
    private readonly accounts: AccountsRepository,
    private readonly transactions: TransactionsRepository,
    private readonly budgets: BudgetsRepository,
    private readonly goals: GoalsRepository,
    private readonly recurring: RecurringRepository,
  ) {}

  /** `month` is YYYY-MM. */
  monthlyReport(userId: number, month: string): Report {
    const [year, m] = month.split('-').map(Number);
    const from = `${month}-01`;
    const to = `${month}-${String(lastDayOfMonth(year, m)).padStart(2, '0')}`;
    return new Report(userId, from, to, this.transactions.forPeriod(userId, from, to));
  }

  build(userId: number, today: string) {
    const accounts = this.accounts.allForUser(userId);
    const budgets = this.budgets.allForUser(userId, today);
    const upcomingLimit = addDays(today, 7);

    return {
      month: today.slice(0, 7),
      total_balance: accounts.reduce((sum, a) => sum + a.getCurrentBalance(), 0),
      accounts,
      this_month: this.monthlyReport(userId, today.slice(0, 7)).generate(),
      budgets,
      budget_alerts: budgets.map((b) => b.alertMessage()).filter((m): m is string => m !== null),
      savings_goals: this.goals.allForUser(userId),
      upcoming_recurring: this.recurring.allForUser(userId).filter((r) => r.isActive && r.nextRunOn <= upcomingLimit),
    };
  }
}
