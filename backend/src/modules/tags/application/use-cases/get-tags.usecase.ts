import { Inject, Injectable } from '@nestjs/common';
import { ITagRepository, TAG_REPOSITORY, TagEntity } from '../../domain';

@Injectable()
export class GetTagsUseCase {
  constructor(@Inject(TAG_REPOSITORY) private readonly tags: ITagRepository) {}

  execute(userId: number): Promise<TagEntity[]> {
    return this.tags.findAllForUser(userId);
  }
}
