import { Injectable } from '@nestjs/common';
import { Tag } from '@prisma/client';
import { PrismaService } from '@prisma/prisma.service';
import { ITagRepository, TagEntity } from '@modules/tags/domain';

@Injectable()
export class TagRepository implements ITagRepository {
  constructor(private readonly prisma: PrismaService) {}

  async findForUser(id: number, userId: number): Promise<TagEntity | null> {
    const row = await this.prisma.tag.findFirst({ where: { id, userId } });
    return row ? TagRepository.toEntity(row) : null;
  }

  async findAllForUser(userId: number): Promise<TagEntity[]> {
    const rows = await this.prisma.tag.findMany({
      where: { userId },
      orderBy: { name: 'asc' },
    });
    return rows.map((row) => TagRepository.toEntity(row));
  }

  async missingIds(ids: number[], userId: number): Promise<number[]> {
    const owned = await this.prisma.tag.findMany({
      where: { id: { in: ids }, userId },
      select: { id: true },
    });
    const ownedIds = new Set(owned.map((t) => t.id));
    return ids.filter((id) => !ownedIds.has(id));
  }

  async create(tag: TagEntity): Promise<TagEntity> {
    const row = await this.prisma.tag.create({
      data: { userId: tag.userId, name: tag.name },
    });
    return TagRepository.toEntity(row);
  }

  async update(tag: TagEntity): Promise<TagEntity> {
    const row = await this.prisma.tag.update({
      where: { id: tag.id! },
      data: { name: tag.name },
    });
    return TagRepository.toEntity(row);
  }

  async delete(tag: TagEntity): Promise<void> {
    await this.prisma.tag.delete({ where: { id: tag.id! } });
  }

  private static toEntity(row: Tag): TagEntity {
    return new TagEntity(row.id, row.userId, row.name);
  }
}
