import { Inject, Injectable } from '@nestjs/common';
import { ITagRepository, TAG_REPOSITORY } from '../../domain';
import { GetTagByIdUseCase } from './get-tag-by-id.usecase';

@Injectable()
export class DeleteTagUseCase {
  constructor(
    @Inject(TAG_REPOSITORY) private readonly tags: ITagRepository,
    private readonly getTagById: GetTagByIdUseCase,
  ) {}

  async execute(id: number, userId: number): Promise<void> {
    await this.tags.delete(await this.getTagById.execute(id, userId));
  }
}
