import { Inject, Injectable, NotFoundException } from '@nestjs/common';
import {
  BUDGET_REPOSITORY,
  BudgetEntity,
  IBudgetRepository,
} from '../../domain';

@Injectable()
export class GetBudgetByIdUseCase {
  constructor(
    @Inject(BUDGET_REPOSITORY) private readonly budgets: IBudgetRepository,
  ) {}

  async execute(id: number, userId: number): Promise<BudgetEntity> {
    const budget = await this.budgets.findForUser(id, userId);
    if (!budget) throw new NotFoundException('بودجه پیدا نشد');
    return budget;
  }
}
