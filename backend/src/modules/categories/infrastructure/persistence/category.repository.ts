import { Injectable } from '@nestjs/common';
import { Category } from '@prisma/client';
import { PrismaService } from '@prisma/prisma.service';
import {
  CategoryEntity,
  ICategoryRepository,
} from '@modules/categories/domain';

@Injectable()
export class CategoryRepository implements ICategoryRepository {
  constructor(private readonly prisma: PrismaService) {}

  async findVisible(
    id: number,
    userId: number,
  ): Promise<CategoryEntity | null> {
    const row = await this.prisma.category.findFirst({
      where: { id, OR: [{ userId: null }, { userId }] },
    });
    return row ? CategoryRepository.toEntity(row) : null;
  }

  async findAllVisible(
    userId: number,
    type?: string,
  ): Promise<CategoryEntity[]> {
    const rows = await this.prisma.category.findMany({
      where: { OR: [{ userId: null }, { userId }], ...(type && { type }) },
      orderBy: [{ type: 'asc' }, { id: 'asc' }],
    });
    return rows.map((row) => CategoryRepository.toEntity(row));
  }

  async nameTaken(
    userId: number,
    name: string,
    exceptId?: number,
  ): Promise<boolean> {
    const count = await this.prisma.category.count({
      where: {
        OR: [{ userId: null }, { userId }],
        name: name.trim(),
        ...(exceptId !== undefined && { NOT: { id: exceptId } }),
      },
    });
    return count > 0;
  }

  async isInUse(id: number): Promise<boolean> {
    const [transactions, budgets, recurring] = await Promise.all([
      this.prisma.transaction.count({ where: { categoryId: id } }),
      this.prisma.budget.count({ where: { categoryId: id } }),
      this.prisma.recurringTransaction.count({ where: { categoryId: id } }),
    ]);
    return transactions + budgets + recurring > 0;
  }

  async create(category: CategoryEntity): Promise<CategoryEntity> {
    const row = await this.prisma.category.create({
      data: {
        userId: category.userId,
        name: category.name,
        type: category.type,
        color: category.color,
      },
    });
    return CategoryRepository.toEntity(row);
  }

  async update(category: CategoryEntity): Promise<CategoryEntity> {
    const row = await this.prisma.category.update({
      where: { id: category.id! },
      data: { name: category.name, color: category.color },
    });
    return CategoryRepository.toEntity(row);
  }

  async delete(category: CategoryEntity): Promise<void> {
    await this.prisma.category.delete({ where: { id: category.id! } });
  }

  private static toEntity(row: Category): CategoryEntity {
    return new CategoryEntity(
      row.id,
      row.userId,
      row.name,
      row.type as CategoryEntity['type'],
      row.color,
      row.createdAt,
    );
  }
}
