import {
  ForbiddenException,
  Inject,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import {
  CATEGORY_REPOSITORY,
  CategoryEntity,
  ICategoryRepository,
} from '../../domain';

@Injectable()
export class GetCategoryByIdUseCase {
  constructor(
    @Inject(CATEGORY_REPOSITORY)
    private readonly categories: ICategoryRepository,
  ) {}

  async execute(id: number, userId: number): Promise<CategoryEntity> {
    const category = await this.categories.findVisible(id, userId);
    if (!category) throw new NotFoundException('دسته پیدا نشد');
    return category;
  }

  /** Same, but only the user's own categories (defaults are read-only). */
  async executeEditable(id: number, userId: number): Promise<CategoryEntity> {
    const category = await this.execute(id, userId);
    if (!category.isEditableBy(userId)) {
      throw new ForbiddenException(
        'دسته‌های پیش‌فرض قابل ویرایش یا حذف نیستند',
      );
    }
    return category;
  }
}
