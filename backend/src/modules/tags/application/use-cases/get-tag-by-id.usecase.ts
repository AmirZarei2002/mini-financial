import { Inject, Injectable, NotFoundException } from '@nestjs/common';
import { ITagRepository, TAG_REPOSITORY, TagEntity } from '../../domain';

@Injectable()
export class GetTagByIdUseCase {
  constructor(@Inject(TAG_REPOSITORY) private readonly tags: ITagRepository) {}

  async execute(id: number, userId: number): Promise<TagEntity> {
    const tag = await this.tags.findForUser(id, userId);
    if (!tag) throw new NotFoundException('برچسب پیدا نشد');
    return tag;
  }
}
