import { Injectable } from '@nestjs/common';
import { SavingsGoal } from '@prisma/client';
import { PrismaService } from '@prisma/prisma.service';
import { IGoalRepository, SavingsGoalEntity } from '@modules/goals/domain';

@Injectable()
export class GoalRepository implements IGoalRepository {
  constructor(private readonly prisma: PrismaService) {}

  async findForUser(
    id: number,
    userId: number,
  ): Promise<SavingsGoalEntity | null> {
    const row = await this.prisma.savingsGoal.findFirst({
      where: { id, userId },
    });
    return row ? GoalRepository.toEntity(row) : null;
  }

  async findAllForUser(userId: number): Promise<SavingsGoalEntity[]> {
    const rows = await this.prisma.savingsGoal.findMany({
      where: { userId },
      orderBy: [
        { isAchieved: 'asc' },
        { deadline: { sort: 'asc', nulls: 'last' } },
        { id: 'asc' },
      ],
    });
    return rows.map((row) => GoalRepository.toEntity(row));
  }

  async create(goal: SavingsGoalEntity): Promise<SavingsGoalEntity> {
    const row = await this.prisma.savingsGoal.create({
      data: { ...GoalRepository.toData(goal), userId: goal.userId },
    });
    return GoalRepository.toEntity(row);
  }

  async update(goal: SavingsGoalEntity): Promise<SavingsGoalEntity> {
    const row = await this.prisma.savingsGoal.update({
      where: { id: goal.id! },
      data: GoalRepository.toData(goal),
    });
    return GoalRepository.toEntity(row);
  }

  async delete(goal: SavingsGoalEntity): Promise<void> {
    await this.prisma.savingsGoal.delete({ where: { id: goal.id! } });
  }

  private static toData(goal: SavingsGoalEntity) {
    return {
      name: goal.name,
      targetAmount: goal.targetAmount,
      savedAmount: goal.savedAmount,
      deadline: goal.deadline,
      isAchieved: goal.isAchieved,
    };
  }

  private static toEntity(row: SavingsGoal): SavingsGoalEntity {
    return new SavingsGoalEntity(
      row.id,
      row.userId,
      row.name,
      Number(row.targetAmount),
      Number(row.savedAmount),
      row.deadline,
      row.isAchieved,
      row.createdAt,
    );
  }
}
