import { Inject, Injectable } from '@nestjs/common';
import {
  BUDGET_REPOSITORY,
  BudgetEntity,
  IBudgetRepository,
} from '../../domain';
import { UpdateBudgetDto } from '../dtos/update-budget.dto';
import { GetBudgetByIdUseCase } from './get-budget-by-id.usecase';

@Injectable()
export class UpdateBudgetUseCase {
  constructor(
    @Inject(BUDGET_REPOSITORY) private readonly budgets: IBudgetRepository,
    private readonly getBudgetById: GetBudgetByIdUseCase,
  ) {}

  async execute(
    id: number,
    userId: number,
    dto: UpdateBudgetDto,
  ): Promise<BudgetEntity> {
    const budget = await this.getBudgetById.execute(id, userId);
    budget.setLimits(
      dto.amount ?? budget.amount,
      dto.period_start ?? budget.periodStart,
      dto.period_end ?? budget.periodEnd,
    );
    return this.budgets.update(budget);
  }
}
