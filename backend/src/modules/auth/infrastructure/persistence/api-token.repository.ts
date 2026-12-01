import { Injectable } from '@nestjs/common';
import { PrismaService } from '@prisma/prisma.service';
import { IApiTokenRepository } from '@modules/auth/domain';

@Injectable()
export class ApiTokenRepository implements IApiTokenRepository {
  constructor(private readonly prisma: PrismaService) {}

  async create(
    userId: number,
    tokenHash: string,
    expiresAt: string,
  ): Promise<void> {
    await this.prisma.apiToken.create({
      data: { userId, tokenHash, expiresAt },
    });
  }

  async findUserId(tokenHash: string, now: string): Promise<number | null> {
    const row = await this.prisma.apiToken.findFirst({
      where: { tokenHash, expiresAt: { gt: now } },
      select: { userId: true },
    });
    return row?.userId ?? null;
  }

  async delete(tokenHash: string): Promise<void> {
    await this.prisma.apiToken.deleteMany({ where: { tokenHash } });
  }
}
