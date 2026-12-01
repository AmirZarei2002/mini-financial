import { Module } from '@nestjs/common';
import { AccountsModule } from './accounts/accounts.module';
import { AuthModule } from './auth/auth.module';
import { BudgetsModule } from './budgets/budgets.module';
import { CategoriesModule } from './categories/categories.module';
import { CommonModule } from './common/common.module';
import { DatabaseModule } from './database/database.module';
import { GoalsModule } from './goals/goals.module';
import { RecurringModule } from './recurring/recurring.module';
import { ReportsModule } from './reports/reports.module';
import { TagsModule } from './tags/tags.module';
import { TransactionsModule } from './transactions/transactions.module';
import { TransfersModule } from './transfers/transfers.module';

/**
 * Root module. Nest's dependency injection builds every object and passes it its
 * dependencies through the constructor (GRASP Low Coupling).
 */
@Module({
  imports: [
    DatabaseModule,
    CommonModule,
    AuthModule,
    AccountsModule,
    CategoriesModule,
    TransactionsModule,
    TransfersModule,
    TagsModule,
    BudgetsModule,
    RecurringModule,
    GoalsModule,
    ReportsModule,
  ],
})
export class AppModule {}
