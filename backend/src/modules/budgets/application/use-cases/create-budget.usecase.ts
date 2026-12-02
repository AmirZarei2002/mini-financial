import { Inject, Injectable } from '@nestjs/common';
import { DomainException } from '@common/exceptions/domain.exception';
import {
  CATEGORY_REPOSITORY,
  ICategoryRepository,
} from '@modules/categories/domain';
import {
  BUDGET_REPOSITORY,
  BudgetEntity,
  IBudgetRepository,
} from '../../domain';
import { CreateBudgetDto } from '../dtos/create-budget.dto';

/** UC8 Set Budget (FR7). */
@Injectable()
export class CreateBudgetUseCase {
  constructor(
    @Inject(BUDGET_REPOSITORY) private readonly budgets: IBudgetRepository,
    @Inject(CATEGORY_REPOSITORY)
    private readonly categories: ICategoryRepository,
  ) {}

  async execute(userId: number, dto: CreateBudgetDto): Promise<BudgetEntity> {
    const category = await this.categories.findVisible(dto.category_id, userId);
    if (!category) throw new DomainException('دسته پیدا نشد', 'category_id');

    // GRASP Creator: the category builds its own budget
    const budget = category.createBudget(
      userId,
      dto.amount,
      dto.period_start,
      dto.period_end,
    );
    return this.budgets.create(budget);
  }
}
