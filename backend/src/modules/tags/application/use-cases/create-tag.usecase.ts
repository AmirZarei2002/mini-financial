import { Inject, Injectable } from '@nestjs/common';
import { ITagRepository, TAG_REPOSITORY, TagEntity } from '../../domain';
import { TagDto } from '../dtos/tag.dto';

/** FR11 tags. */
@Injectable()
export class CreateTagUseCase {
  constructor(@Inject(TAG_REPOSITORY) private readonly tags: ITagRepository) {}

  execute(userId: number, dto: TagDto): Promise<TagEntity> {
    return this.tags.create(new TagEntity(null, userId, dto.name));
  }
}
