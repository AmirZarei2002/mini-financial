import { Injectable } from '@nestjs/common';
import { Transfer } from '@prisma/client';
import { PrismaService } from '@prisma/prisma.service';
import { ITransferRepository, TransferEntity } from '@modules/transfers/domain';

@Injectable()
export class TransferRepository implements ITransferRepository {
  constructor(private readonly prisma: PrismaService) {}

  async findForUser(
    id: number,
    userId: number,
  ): Promise<TransferEntity | null> {
    const row = await this.prisma.transfer.findFirst({ where: { id, userId } });
    return row ? TransferRepository.toEntity(row) : null;
  }

  async findAllForUser(userId: number): Promise<TransferEntity[]> {
    const rows = await this.prisma.transfer.findMany({
      where: { userId },
      orderBy: [{ occurredOn: 'desc' }, { id: 'desc' }],
    });
    return rows.map((row) => TransferRepository.toEntity(row));
  }

  async create(transfer: TransferEntity): Promise<TransferEntity> {
    const row = await this.prisma.transfer.create({
      data: {
        userId: transfer.userId,
        fromAccountId: transfer.fromAccountId,
        toAccountId: transfer.toAccountId,
        amount: transfer.amount,
        occurredOn: transfer.date,
        description: transfer.description,
      },
    });
    return TransferRepository.toEntity(row);
  }

  async delete(transfer: TransferEntity): Promise<void> {
    await this.prisma.transfer.delete({ where: { id: transfer.id! } });
  }

  private static toEntity(row: Transfer): TransferEntity {
    return new TransferEntity(
      row.id,
      row.userId,
      row.fromAccountId,
      row.toAccountId,
      Number(row.amount),
      row.occurredOn,
      row.description,
      row.createdAt,
    );
  }
}
