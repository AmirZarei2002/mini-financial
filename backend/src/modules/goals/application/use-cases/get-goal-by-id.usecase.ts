import { Inject, Injectable, NotFoundException } from '@nestjs/common';
import {
  GOAL_REPOSITORY,
  IGoalRepository,
  SavingsGoalEntity,
} from '../../domain';

@Injectable()
export class GetGoalByIdUseCase {
  constructor(
    @Inject(GOAL_REPOSITORY) private readonly goals: IGoalRepository,
  ) {}

  async execute(id: number, userId: number): Promise<SavingsGoalEntity> {
    const goal = await this.goals.findForUser(id, userId);
    if (!goal) throw new NotFoundException('هدف پس‌انداز پیدا نشد');
    return goal;
  }
}
