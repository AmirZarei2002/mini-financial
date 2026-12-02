import { Inject, Injectable } from '@nestjs/common';
import { GOAL_REPOSITORY, IGoalRepository } from '../../domain';
import { GetGoalByIdUseCase } from './get-goal-by-id.usecase';

@Injectable()
export class DeleteGoalUseCase {
  constructor(
    @Inject(GOAL_REPOSITORY) private readonly goals: IGoalRepository,
    private readonly getGoalById: GetGoalByIdUseCase,
  ) {}

  async execute(id: number, userId: number): Promise<void> {
    await this.goals.delete(await this.getGoalById.execute(id, userId));
  }
}
