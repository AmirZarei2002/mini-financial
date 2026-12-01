import { ConflictException, Inject, Injectable } from '@nestjs/common';
import {
  CATEGORY_REPOSITORY,
  CategoryEntity,
  ICategoryRepository,
} from '../../domain';
import { UpdateCategoryDto } from '../dtos/update-category.dto';
import { GetCategoryByIdUseCase } from './get-category-by-id.usecase';

@Injectable()
export class UpdateCategoryUseCase {
  constructor(
    @Inject(CATEGORY_REPOSITORY)
    private readonly categories: ICategoryRepository,
    private readonly getCategoryById: GetCategoryByIdUseCase,
  ) {}

  async execute(
    id: number,
    userId: number,
    dto: UpdateCategoryDto,
  ): Promise<CategoryEntity> {
    const category = await this.getCategoryById.executeEditable(id, userId);
    if (dto.name !== undefined) {
      category.rename(dto.name);
      if (await this.categories.nameTaken(userId, category.name, id)) {
        throw new ConflictException(
          `دسته‌ای با نام «${category.name}» از قبل وجود دارد`,
        );
      }
    }
    if (dto.color !== undefined) category.setColor(dto.color);
    return this.categories.update(category);
  }
}
