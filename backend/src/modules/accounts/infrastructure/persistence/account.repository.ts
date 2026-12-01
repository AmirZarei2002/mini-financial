import { Injectable } from '@nestjs/common';
import { Account } from '@prisma/client';
import { PrismaService } from '@prisma/prisma.service';
import { AccountEntity, IAccountRepository } from '@modules/accounts/domain';

/** GRASP Pure Fabrication: keeps database code out of AccountEntity. */
@Injectable()
export class AccountRepository implements IAccountRepository {
  constructor(private readonly prisma: PrismaService) {}

  async findForUser(id: number, userId: number): Promise<AccountEntity | null> {
    const row = await this.prisma.account.findFirst({ where: { id, userId } });
    return row ? (await this.withTotals([row]))[0] : null;
  }

  async findAllForUser(userId: number): Promise<AccountEntity[]> {
    const rows = await this.prisma.account.findMany({
      where: { userId },
      orderBy: { id: 'asc' },
    });
    return this.withTotals(rows);
  }

  async create(account: AccountEntity): Promise<AccountEntity> {
    const row = await this.prisma.account.create({
      data: {
        userId: account.userId,
        name: account.name,
        type: account.type,
        initialBalance: account.initialBalance,
        isActive: account.isActive,
      },
    });
    return (await this.withTotals([row]))[0];
  }

  async update(account: AccountEntity): Promise<AccountEntity> {
    const row = await this.prisma.account.update({
      where: { id: account.id! },
      data: {
        name: account.name,
        type: account.type,
        initialBalance: account.initialBalance,
        isActive: account.isActive,
      },
    });
    return (await this.withTotals([row]))[0];
  }

  async delete(account: AccountEntity): Promise<void> {
    await this.prisma.account.delete({ where: { id: account.id! } });
  }

  /** Loads the sums each account needs to compute its own balance (R4). */
  private async withTotals(rows: Account[]): Promise<AccountEntity[]> {
    const ids = rows.map((r) => r.id);
    const [byType, outgoing, incoming] = await Promise.all([
      this.prisma.transaction.groupBy({
        by: ['accountId', 'type'],
        where: { accountId: { in: ids } },
        _sum: { amount: true },
      }),
      this.prisma.transfer.groupBy({
        by: ['fromAccountId'],
        where: { fromAccountId: { in: ids } },
        _sum: { amount: true },
      }),
      this.prisma.transfer.groupBy({
        by: ['toAccountId'],
        where: { toAccountId: { in: ids } },
        _sum: { amount: true },
      }),
    ]);
    const sum = (value: bigint | null | undefined) => Number(value ?? 0);

    return rows.map((row) => {
      const account = new AccountEntity(
        row.id,
        row.userId,
        row.name,
        row.type as AccountEntity['type'],
        Number(row.initialBalance),
        row.isActive,
        row.createdAt,
      );
      for (const g of byType.filter((x) => x.accountId === row.id)) {
        if (g.type === 'income') account.totalIncome = sum(g._sum.amount);
        if (g.type === 'expense') account.totalExpense = sum(g._sum.amount);
      }
      account.transfersOut = sum(
        outgoing.find((x) => x.fromAccountId === row.id)?._sum.amount,
      );
      account.transfersIn = sum(
        incoming.find((x) => x.toAccountId === row.id)?._sum.amount,
      );
      return account;
    });
  }
}
