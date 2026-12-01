import { Inject, Injectable } from '@nestjs/common';
import { ITagRepository, TAG_REPOSITORY, TagEntity } from '../../domain';
import { TagDto } from '../dtos/tag.dto';
import { GetTagByIdUseCase } from './get-tag-by-id.usecase';

@Injectable()
export class UpdateTagUseCase {
  constructor(
    @Inject(TAG_REPOSITORY) private readonly tags: ITagRepository,
    private readonly getTagById: GetTagByIdUseCase,
  ) {}

  async execute(id: number, userId: number, dto: TagDto): Promise<TagEntity> {
    const tag = await this.getTagById.execute(id, userId);
    tag.rename(dto.name);
    return this.tags.update(tag);
  }
}
