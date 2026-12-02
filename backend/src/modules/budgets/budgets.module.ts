import { Module } from '@nestjs/common';
import { CategoriesModule } from '@modules/categories/categories.module';
import {
  BudgetMonitor,
  CreateBudgetUseCase,
  DeleteBudgetUseCase,
  GetBudgetByIdUseCase,
  GetBudgetsUseCase,
  UpdateBudgetUseCase,
} from './application';
import { BUDGET_REPOSITORY } from './domain';
import { BudgetController, BudgetRepository } from './infrastructure';

@Module({
  imports: [CategoriesModule],
  controllers: [BudgetController],
  providers: [
    // Repositories
    { provide: BUDGET_REPOSITORY, useClass: BudgetRepository },

    // Services
    BudgetMonitor,

    // Use Cases
    GetBudgetsUseCase,
    GetBudgetByIdUseCase,
    CreateBudgetUseCase,
    UpdateBudgetUseCase,
    DeleteBudgetUseCase,
  ],
  exports: [BUDGET_REPOSITORY, BudgetMonitor],
})
export class BudgetsModule {}
