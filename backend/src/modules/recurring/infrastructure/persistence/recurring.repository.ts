import { Injectable } from '@nestjs/common';
import { RecurringTransaction } from '@prisma/client';
import { PrismaService } from '@prisma/prisma.service';
import {
  IRecurringRepository,
  RecurringTransactionEntity,
} from '@modules/recurring/domain';
import type { TransactionEntity } from '@modules/transactions/domain';

@Injectable()
export class RecurringRepository implements IRecurringRepository {
  constructor(private readonly prisma: PrismaService) {}

  async findForUser(
    id: number,
    userId: number,
  ): Promise<RecurringTransactionEntity | null> {
    const row = await this.prisma.recurringTransaction.findFirst({
      where: { id, userId },
    });
    return row ? RecurringRepository.toEntity(row) : null;
  }

  async findAllForUser(userId: number): Promise<RecurringTransactionEntity[]> {
    const rows = await this.prisma.recurringTransaction.findMany({
      where: { userId },
      orderBy: [{ nextRunOn: 'asc' }, { id: 'asc' }],
    });
    return rows.map((row) => RecurringRepository.toEntity(row));
  }

  async findDueForUser(
    userId: number,
    today: string,
  ): Promise<RecurringTransactionEntity[]> {
    const rows = await this.prisma.recurringTransaction.findMany({
      where: { userId, isActive: true, nextRunOn: { lte: today } },
      orderBy: [{ nextRunOn: 'asc' }, { id: 'asc' }],
    });
    return rows.map((row) => RecurringRepository.toEntity(row));
  }

  async create(
    item: RecurringTransactionEntity,
  ): Promise<RecurringTransactionEntity> {
    const row = await this.prisma.recurringTransaction.create({
      data: { ...RecurringRepository.toData(item), userId: item.userId },
    });
    return RecurringRepository.toEntity(row);
  }

  async update(
    item: RecurringTransactionEntity,
  ): Promise<RecurringTransactionEntity> {
    const row = await this.prisma.recurringTransaction.update({
      where: { id: item.id! },
      data: RecurringRepository.toData(item),
    });
    return RecurringRepository.toEntity(row);
  }

  async delete(item: RecurringTransactionEntity): Promise<void> {
    await this.prisma.recurringTransaction.delete({ where: { id: item.id! } });
  }

  async saveRun(
    item: RecurringTransactionEntity,
    created: TransactionEntity,
  ): Promise<number> {
    const [, transaction] = await this.prisma.$transaction([
      this.prisma.recurringTransaction.update({
        where: { id: item.id! },
        data: { nextRunOn: item.nextRunOn, isActive: item.isActive },
      }),
      this.prisma.transaction.create({
        data: {
          userId: created.userId,
          accountId: created.accountId,
          categoryId: created.categoryId,
          type: created.type,
          amount: created.amount,
          occurredOn: created.date,
          description: created.description,
        },
      }),
    ]);
    return transaction.id;
  }

  private static toData(item: RecurringTransactionEntity) {
    return {
      accountId: item.accountId,
      categoryId: item.categoryId,
      type: item.type,
      amount: item.amount,
      frequency: item.frequency,
      startOn: item.startOn,
      endOn: item.endOn,
      nextRunOn: item.nextRunOn,
      description: item.description,
      isActive: item.isActive,
    };
  }

  private static toEntity(
    row: RecurringTransaction,
  ): RecurringTransactionEntity {
    return new RecurringTransactionEntity(
      row.id,
      row.userId,
      row.accountId,
      row.categoryId ?? 0,
      row.type as RecurringTransactionEntity['type'],
      Number(row.amount),
      row.frequency as RecurringTransactionEntity['frequency'],
      row.startOn,
      row.endOn,
      row.nextRunOn,
      row.description,
      row.isActive,
      row.createdAt,
    );
  }
}
