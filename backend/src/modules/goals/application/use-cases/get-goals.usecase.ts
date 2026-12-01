import { Inject, Injectable } from '@nestjs/common';
import {
  GOAL_REPOSITORY,
  IGoalRepository,
  SavingsGoalEntity,
} from '../../domain';

@Injectable()
export class GetGoalsUseCase {
  constructor(
    @Inject(GOAL_REPOSITORY) private readonly goals: IGoalRepository,
  ) {}

  execute(userId: number): Promise<SavingsGoalEntity[]> {
    return this.goals.findAllForUser(userId);
  }
}
