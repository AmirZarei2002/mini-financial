import { Inject, Injectable } from '@nestjs/common';
import {
  GOAL_REPOSITORY,
  IGoalRepository,
  SavingsGoalEntity,
} from '../../domain';
import { CreateGoalDto } from '../dtos/create-goal.dto';

/** UC9 Define Savings Goal (FR8). */
@Injectable()
export class CreateGoalUseCase {
  constructor(
    @Inject(GOAL_REPOSITORY) private readonly goals: IGoalRepository,
  ) {}

  execute(userId: number, dto: CreateGoalDto): Promise<SavingsGoalEntity> {
    const goal = new SavingsGoalEntity(
      null,
      userId,
      dto.name,
      dto.target_amount,
      dto.saved_amount ?? 0,
      dto.deadline ?? null,
    );
    return this.goals.create(goal);
  }
}
