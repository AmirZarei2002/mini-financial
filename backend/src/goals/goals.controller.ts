import { Body, Controller, Delete, Get, HttpCode, Param, ParseIntPipe, Post, Put } from '@nestjs/common';
import { ApiError } from '../common/api-exception.filter';
import { UserId } from '../common/auth.decorators';
import { CreateGoalDto, DepositDto, UpdateGoalDto } from './goals.dto';
import { GoalsRepository } from './goals.repository';
import { SavingsGoal } from './savings-goal';

/** GRASP Controller for UC9 Define Savings Goal (FR8). */
@Controller('api/goals')
export class GoalsController {
  constructor(private readonly goals: GoalsRepository) {}

  @Get()
  index(@UserId() userId: number): SavingsGoal[] {
    return this.goals.allForUser(userId);
  }

  @Get(':id')
  show(@UserId() userId: number, @Param('id', ParseIntPipe) id: number): SavingsGoal {
    return this.find(id, userId);
  }

  @Post()
  store(@UserId() userId: number, @Body() dto: CreateGoalDto): SavingsGoal {
    return this.goals.save(new SavingsGoal(null, userId, dto.name, dto.target_amount, dto.saved_amount ?? 0, dto.deadline ?? null));
  }

  @Put(':id')
  update(@UserId() userId: number, @Param('id', ParseIntPipe) id: number, @Body() dto: UpdateGoalDto): SavingsGoal {
    const goal = this.find(id, userId);
    goal.update({ name: dto.name, targetAmount: dto.target_amount, deadline: dto.deadline });
    return this.goals.save(goal);
  }

  /** Put money toward the goal. */
  @Post(':id/deposit')
  @HttpCode(200)
  deposit(@UserId() userId: number, @Param('id', ParseIntPipe) id: number, @Body() dto: DepositDto): SavingsGoal {
    const goal = this.find(id, userId);
    goal.addSaving(dto.amount);
    return this.goals.save(goal);
  }

  @Delete(':id')
  @HttpCode(204)
  destroy(@UserId() userId: number, @Param('id', ParseIntPipe) id: number): void {
    this.goals.delete(this.find(id, userId));
  }

  private find(id: number, userId: number): SavingsGoal {
    const goal = this.goals.findForUser(id, userId);
    if (!goal) throw ApiError.notFound('هدف پس‌انداز');
    return goal;
  }
}
