import { ConflictException, Inject, Injectable } from '@nestjs/common';
import { TransactionType } from '@common/constants/transaction-types.constant';
import {
  CATEGORY_REPOSITORY,
  CategoryEntity,
  ICategoryRepository,
} from '../../domain';
import { CreateCategoryDto } from '../dtos/create-category.dto';

/** UC4 Manage Categories (FR4, R3). */
@Injectable()
export class CreateCategoryUseCase {
  constructor(
    @Inject(CATEGORY_REPOSITORY)
    private readonly categories: ICategoryRepository,
  ) {}

  async execute(
    userId: number,
    dto: CreateCategoryDto,
  ): Promise<CategoryEntity> {
    const category = new CategoryEntity(
      null,
      userId,
      dto.name,
      dto.type as TransactionType,
      dto.color ?? null,
    );
    if (await this.categories.nameTaken(userId, category.name)) {
      throw new ConflictException(
        `دسته‌ای با نام «${category.name}» از قبل وجود دارد`,
      );
    }
    return this.categories.create(category);
  }
}
