import { Inject, Injectable } from '@nestjs/common';
import {
  CATEGORY_REPOSITORY,
  CategoryEntity,
  ICategoryRepository,
} from '../../domain';

@Injectable()
export class GetCategoriesUseCase {
  constructor(
    @Inject(CATEGORY_REPOSITORY)
    private readonly categories: ICategoryRepository,
  ) {}

  execute(userId: number, type?: string): Promise<CategoryEntity[]> {
    return this.categories.findAllVisible(userId, type);
  }
}
