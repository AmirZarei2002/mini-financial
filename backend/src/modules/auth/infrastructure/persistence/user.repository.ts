import { Injectable } from '@nestjs/common';
import { User } from '@prisma/client';
import { PrismaService } from '@prisma/prisma.service';
import { IUserRepository, UserEntity } from '@modules/auth/domain';

/** GRASP Pure Fabrication: keeps database code out of UserEntity. */
@Injectable()
export class UserRepository implements IUserRepository {
  constructor(private readonly prisma: PrismaService) {}

  async findById(id: number): Promise<UserEntity | null> {
    const row = await this.prisma.user.findUnique({ where: { id } });
    return row ? UserRepository.toEntity(row) : null;
  }

  async findByEmail(email: string): Promise<UserEntity | null> {
    const row = await this.prisma.user.findUnique({
      where: { email: email.trim().toLowerCase() },
    });
    return row ? UserRepository.toEntity(row) : null;
  }

  async create(user: UserEntity): Promise<UserEntity> {
    const row = await this.prisma.user.create({
      data: {
        fullName: user.fullName,
        email: user.email,
        passwordHash: user.getPasswordHash(),
        currency: user.currency,
      },
    });
    return UserRepository.toEntity(row);
  }

  async update(user: UserEntity): Promise<UserEntity> {
    const row = await this.prisma.user.update({
      where: { id: user.id! },
      data: { fullName: user.fullName, currency: user.currency },
    });
    return UserRepository.toEntity(row);
  }

  private static toEntity(row: User): UserEntity {
    return new UserEntity(
      row.id,
      row.fullName,
      row.email,
      row.passwordHash,
      row.currency,
      row.createdAt,
    );
  }
}
