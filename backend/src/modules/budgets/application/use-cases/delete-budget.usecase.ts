import { Inject, Injectable } from '@nestjs/common';
import { BUDGET_REPOSITORY, IBudgetRepository } from '../../domain';
import { GetBudgetByIdUseCase } from './get-budget-by-id.usecase';

@Injectable()
export class DeleteBudgetUseCase {
  constructor(
    @Inject(BUDGET_REPOSITORY) private readonly budgets: IBudgetRepository,
    private readonly getBudgetById: GetBudgetByIdUseCase,
  ) {}

  async execute(id: number, userId: number): Promise<void> {
    await this.budgets.delete(await this.getBudgetById.execute(id, userId));
  }
}
