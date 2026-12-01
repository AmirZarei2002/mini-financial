import { Module } from '@nestjs/common';
import {
  CreateTagUseCase,
  DeleteTagUseCase,
  GetTagByIdUseCase,
  GetTagsUseCase,
  UpdateTagUseCase,
} from './application';
import { TAG_REPOSITORY } from './domain';
import { TagController, TagRepository } from './infrastructure';

@Module({
  controllers: [TagController],
  providers: [
    // Repositories
    { provide: TAG_REPOSITORY, useClass: TagRepository },

    // Use Cases
    GetTagsUseCase,
    GetTagByIdUseCase,
    CreateTagUseCase,
    UpdateTagUseCase,
    DeleteTagUseCase,
  ],
  exports: [TAG_REPOSITORY],
})
export class TagsModule {}
