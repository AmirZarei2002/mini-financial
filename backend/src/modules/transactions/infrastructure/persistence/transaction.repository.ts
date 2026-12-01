import { Injectable } from '@nestjs/common';
import { Prisma } from '@prisma/client';
import { PrismaService } from '@prisma/prisma.service';
import {
  ITransactionRepository,
  TransactionEntity,
  TransactionFilter,
} from '@modules/transactions/domain';

const INCLUDE = {
  account: { select: { name: true } },
  category: { select: { name: true } },
  tags: { select: { tagId: true } },
} satisfies Prisma.TransactionInclude;

type Row = Prisma.TransactionGetPayload<{ include: typeof INCLUDE }>;

@Injectable()
export class TransactionRepository implements ITransactionRepository {
  constructor(private readonly prisma: PrismaService) {}

  async findForUser(
    id: number,
    userId: number,
  ): Promise<TransactionEntity | null> {
    const row = await this.prisma.transaction.findFirst({
      where: { id, userId },
      include: INCLUDE,
    });
    return row ? TransactionRepository.toEntity(row) : null;
  }

  async search(
    userId: number,
    f: TransactionFilter,
  ): Promise<TransactionEntity[]> {
    const rows = await this.prisma.transaction.findMany({
      where: {
        userId,
        type: f.type,
        accountId: f.accountId,
        categoryId: f.categoryId,
        occurredOn: { gte: f.from, lte: f.to },
        amount: { gte: f.minAmount, lte: f.maxAmount },
        description: f.search ? { contains: f.search } : undefined,
        tags: f.tagId ? { some: { tagId: f.tagId } } : undefined,
      },
      include: INCLUDE,
      orderBy: [{ occurredOn: 'desc' }, { id: 'desc' }],
    });
    return rows.map((row) => TransactionRepository.toEntity(row));
  }

  async save(t: TransactionEntity): Promise<TransactionEntity> {
    const data = {
      accountId: t.accountId,
      categoryId: t.categoryId,
      type: t.type,
      amount: t.amount,
      occurredOn: t.date,
      description: t.description,
    };
    const tags = t.tagIds.map((tagId) => ({ tagId }));
    const row =
      t.id === null
        ? await this.prisma.transaction.create({
            data: { ...data, userId: t.userId, tags: { create: tags } },
            include: INCLUDE,
          })
        : await this.prisma.transaction.update({
            where: { id: t.id },
            data: { ...data, tags: { deleteMany: {}, create: tags } },
            include: INCLUDE,
          });
    return TransactionRepository.toEntity(row);
  }

  async delete(t: TransactionEntity): Promise<void> {
    await this.prisma.transaction.delete({ where: { id: t.id! } });
  }

  static toEntity(row: Row): TransactionEntity {
    const t = new TransactionEntity(
      row.id,
      row.userId,
      row.accountId,
      row.categoryId ?? 0,
      row.type as TransactionEntity['type'],
      Number(row.amount),
      row.occurredOn,
      row.description,
      row.createdAt,
    );
    t.accountName = row.account.name;
    t.categoryName = row.category?.name ?? null;
    t.tagIds = row.tags.map((x) => x.tagId).sort((a, b) => a - b);
    return t;
  }
}
