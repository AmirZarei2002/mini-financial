import { Inject, Injectable } from '@nestjs/common';
import {
  BUDGET_REPOSITORY,
  BudgetEntity,
  IBudgetRepository,
} from '../../domain';

@Injectable()
export class GetBudgetsUseCase {
  constructor(
    @Inject(BUDGET_REPOSITORY) private readonly budgets: IBudgetRepository,
  ) {}

  execute(userId: number, activeOn?: string): Promise<BudgetEntity[]> {
    return this.budgets.findAllForUser(userId, activeOn);
  }
}
