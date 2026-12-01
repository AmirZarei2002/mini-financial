import { Inject, Injectable } from '@nestjs/common';
import {
  GOAL_REPOSITORY,
  IGoalRepository,
  SavingsGoalEntity,
} from '../../domain';
import { DepositDto } from '../dtos/deposit.dto';
import { GetGoalByIdUseCase } from './get-goal-by-id.usecase';

/** FR8: put money toward a goal and see the progress. */
@Injectable()
export class DepositToGoalUseCase {
  constructor(
    @Inject(GOAL_REPOSITORY) private readonly goals: IGoalRepository,
    private readonly getGoalById: GetGoalByIdUseCase,
  ) {}

  async execute(
    id: number,
    userId: number,
    dto: DepositDto,
  ): Promise<SavingsGoalEntity> {
    const goal = await this.getGoalById.execute(id, userId);
    goal.addSaving(dto.amount);
    return this.goals.update(goal);
  }
}
