import { Module } from '@nestjs/common';
import { AccountsModule } from '../accounts/accounts.module';
import { BudgetsModule } from '../budgets/budgets.module';
import { GoalsModule } from '../goals/goals.module';
import { RecurringModule } from '../recurring/recurring.module';
import { TransactionsModule } from '../transactions/transactions.module';
import { DashboardService } from './dashboard.service';
import { ReportsController } from './reports.controller';

@Module({
  imports: [AccountsModule, TransactionsModule, BudgetsModule, GoalsModule, RecurringModule],
  controllers: [ReportsController],
  providers: [DashboardService],
})
export class ReportsModule {}
