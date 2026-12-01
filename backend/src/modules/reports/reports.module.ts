import { Module } from '@nestjs/common';
import { AccountsModule } from '@modules/accounts/accounts.module';
import { BudgetsModule } from '@modules/budgets/budgets.module';
import { GoalsModule } from '@modules/goals/goals.module';
import { RecurringModule } from '@modules/recurring/recurring.module';
import { TransactionsModule } from '@modules/transactions/transactions.module';
import {
  GetDashboardUseCase,
  GetMonthlyReportUseCase,
  GetPeriodReportUseCase,
} from './application';
import { ReportController } from './infrastructure';

@Module({
  imports: [
    AccountsModule,
    TransactionsModule,
    BudgetsModule,
    GoalsModule,
    RecurringModule,
  ],
  controllers: [ReportController],
  providers: [
    GetPeriodReportUseCase,
    GetMonthlyReportUseCase,
    GetDashboardUseCase,
  ],
})
export class ReportsModule {}
