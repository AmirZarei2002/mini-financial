import { Module } from '@nestjs/common';
import {
  CreateGoalUseCase,
  DeleteGoalUseCase,
  DepositToGoalUseCase,
  GetGoalByIdUseCase,
  GetGoalsUseCase,
  UpdateGoalUseCase,
} from './application';
import { GOAL_REPOSITORY } from './domain';
import { GoalController, GoalRepository } from './infrastructure';

@Module({
  controllers: [GoalController],
  providers: [
    // Repositories
    { provide: GOAL_REPOSITORY, useClass: GoalRepository },

    // Use Cases
    GetGoalsUseCase,
    GetGoalByIdUseCase,
    CreateGoalUseCase,
    UpdateGoalUseCase,
    DepositToGoalUseCase,
    DeleteGoalUseCase,
  ],
  exports: [GOAL_REPOSITORY],
})
export class GoalsModule {}
