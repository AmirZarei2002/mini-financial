import { Module } from '@nestjs/common';
import { CategoriesModule } from '../categories/categories.module';
import { BudgetMonitor } from './budget-monitor.service';
import { BudgetsController } from './budgets.controller';
import { BudgetsRepository } from './budgets.repository';

@Module({
  imports: [CategoriesModule],
  controllers: [BudgetsController],
  providers: [BudgetsRepository, BudgetMonitor],
  exports: [BudgetsRepository, BudgetMonitor],
})
export class BudgetsModule {}
