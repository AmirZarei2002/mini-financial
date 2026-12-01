import { Module } from '@nestjs/common';
import {
  CreateCategoryUseCase,
  DeleteCategoryUseCase,
  GetCategoriesUseCase,
  GetCategoryByIdUseCase,
  UpdateCategoryUseCase,
} from './application';
import { CATEGORY_REPOSITORY } from './domain';
import { CategoryController, CategoryRepository } from './infrastructure';

@Module({
  controllers: [CategoryController],
  providers: [
    // Repositories
    { provide: CATEGORY_REPOSITORY, useClass: CategoryRepository },

    // Use Cases
    GetCategoriesUseCase,
    GetCategoryByIdUseCase,
    CreateCategoryUseCase,
    UpdateCategoryUseCase,
    DeleteCategoryUseCase,
  ],
  exports: [CATEGORY_REPOSITORY],
})
export class CategoriesModule {}
