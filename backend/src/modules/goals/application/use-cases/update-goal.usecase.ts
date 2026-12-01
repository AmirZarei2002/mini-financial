import { Inject, Injectable } from '@nestjs/common';
import {
  GOAL_REPOSITORY,
  IGoalRepository,
  SavingsGoalEntity,
} from '../../domain';
import { UpdateGoalDto } from '../dtos/update-goal.dto';
import { GetGoalByIdUseCase } from './get-goal-by-id.usecase';

@Injectable()
export class UpdateGoalUseCase {
  constructor(
    @Inject(GOAL_REPOSITORY) private readonly goals: IGoalRepository,
    private readonly getGoalById: GetGoalByIdUseCase,
  ) {}

  async execute(
    id: number,
    userId: number,
    dto: UpdateGoalDto,
  ): Promise<SavingsGoalEntity> {
    const goal = await this.getGoalById.execute(id, userId);
    goal.update({
      name: dto.name,
      targetAmount: dto.target_amount,
      deadline: dto.deadline,
    });
    return this.goals.update(goal);
  }
}
