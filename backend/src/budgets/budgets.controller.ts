import { Body, Controller, Delete, Get, HttpCode, Param, ParseIntPipe, Post, Put, Query } from '@nestjs/common';
import { CategoriesRepository } from '../categories/categories.repository';
import { ApiError } from '../common/api-exception.filter';
import { UserId } from '../common/auth.decorators';
import { Budget } from './budget';
import { BudgetQueryDto, CreateBudgetDto, UpdateBudgetDto } from './budgets.dto';
import { BudgetsRepository } from './budgets.repository';

/** GRASP Controller for UC8 Set Budget (FR7, R6). */
@Controller('api/budgets')
export class BudgetsController {
  constructor(
    private readonly budgets: BudgetsRepository,
    private readonly categories: CategoriesRepository,
  ) {}

  @Get()
  index(@UserId() userId: number, @Query() query: BudgetQueryDto): Budget[] {
    return this.budgets.allForUser(userId, query.active_on);
  }

  @Get(':id')
  show(@UserId() userId: number, @Param('id', ParseIntPipe) id: number): Budget {
    return this.find(id, userId);
  }

  @Post()
  store(@UserId() userId: number, @Body() dto: CreateBudgetDto): Budget {
    const category = this.categories.findVisible(dto.category_id, userId);
    if (!category) throw ApiError.invalid('category_id', 'دسته پیدا نشد');
    const budget = category.createBudget(userId, dto.amount, dto.period_start, dto.period_end); // Creator
    return this.budgets.save(budget);
  }

  @Put(':id')
  update(@UserId() userId: number, @Param('id', ParseIntPipe) id: number, @Body() dto: UpdateBudgetDto): Budget {
    const budget = this.find(id, userId);
    budget.setLimits(dto.amount ?? budget.amount, dto.period_start ?? budget.periodStart, dto.period_end ?? budget.periodEnd);
    return this.budgets.save(budget);
  }

  @Delete(':id')
  @HttpCode(204)
  destroy(@UserId() userId: number, @Param('id', ParseIntPipe) id: number): void {
    this.budgets.delete(this.find(id, userId));
  }

  private find(id: number, userId: number): Budget {
    const budget = this.budgets.findForUser(id, userId);
    if (!budget) throw ApiError.notFound('بودجه');
    return budget;
  }
}
