import { Injectable } from '@nestjs/common';
import { Prisma } from '@prisma/client';
import { PrismaService } from '@prisma/prisma.service';
import { BudgetEntity, IBudgetRepository } from '@modules/budgets/domain';

const INCLUDE = {
  category: { select: { name: true } },
} satisfies Prisma.BudgetInclude;

type Row = Prisma.BudgetGetPayload<{ include: typeof INCLUDE }>;

@Injectable()
export class BudgetRepository implements IBudgetRepository {
  constructor(private readonly prisma: PrismaService) {}

  async findForUser(id: number, userId: number): Promise<BudgetEntity | null> {
    const row = await this.prisma.budget.findFirst({
      where: { id, userId },
      include: INCLUDE,
    });
    return row ? this.toEntity(row) : null;
  }

  async findAllForUser(
    userId: number,
    activeOn?: string,
  ): Promise<BudgetEntity[]> {
    const rows = await this.prisma.budget.findMany({
      where: {
        userId,
        ...(activeOn && {
          periodStart: { lte: activeOn },
          periodEnd: { gte: activeOn },
        }),
      },
      include: INCLUDE,
      orderBy: activeOn
        ? { id: 'asc' }
        : [{ periodStart: 'desc' }, { id: 'asc' }],
    });
    return Promise.all(rows.map((row) => this.toEntity(row)));
  }

  async findForCategoryOn(
    userId: number,
    categoryId: number,
    date: string,
  ): Promise<BudgetEntity[]> {
    const rows = await this.prisma.budget.findMany({
      where: {
        userId,
        categoryId,
        periodStart: { lte: date },
        periodEnd: { gte: date },
      },
      include: INCLUDE,
    });
    return Promise.all(rows.map((row) => this.toEntity(row)));
  }

  async create(budget: BudgetEntity): Promise<BudgetEntity> {
    const row = await this.prisma.budget.create({
      data: {
        userId: budget.userId,
        categoryId: budget.categoryId,
        amount: budget.amount,
        periodStart: budget.periodStart,
        periodEnd: budget.periodEnd,
      },
      include: INCLUDE,
    });
    return this.toEntity(row);
  }

  async update(budget: BudgetEntity): Promise<BudgetEntity> {
    const row = await this.prisma.budget.update({
      where: { id: budget.id! },
      data: {
        amount: budget.amount,
        periodStart: budget.periodStart,
        periodEnd: budget.periodEnd,
      },
      include: INCLUDE,
    });
    return this.toEntity(row);
  }

  async delete(budget: BudgetEntity): Promise<void> {
    await this.prisma.budget.delete({ where: { id: budget.id! } });
  }

  /** Loads the expenses of the budget's category inside its period, so the budget can judge itself. */
  private async toEntity(row: Row): Promise<BudgetEntity> {
    const { _sum } = await this.prisma.transaction.aggregate({
      where: {
        userId: row.userId,
        categoryId: row.categoryId,
        type: 'expense',
        occurredOn: { gte: row.periodStart, lte: row.periodEnd },
      },
      _sum: { amount: true },
    });
    const budget = new BudgetEntity(
      row.id,
      row.userId,
      row.categoryId,
      Number(row.amount),
      row.periodStart,
      row.periodEnd,
      row.createdAt,
    );
    budget.spent = Number(_sum.amount ?? 0);
    budget.categoryName = row.category.name;
    return budget;
  }
}
