import { ConflictException, Inject, Injectable } from '@nestjs/common';
import { CATEGORY_REPOSITORY, ICategoryRepository } from '../../domain';
import { GetCategoryByIdUseCase } from './get-category-by-id.usecase';

@Injectable()
export class DeleteCategoryUseCase {
  constructor(
    @Inject(CATEGORY_REPOSITORY)
    private readonly categories: ICategoryRepository,
    private readonly getCategoryById: GetCategoryByIdUseCase,
  ) {}

  async execute(id: number, userId: number): Promise<void> {
    const category = await this.getCategoryById.executeEditable(id, userId);
    // R3: every transaction needs a category, so a used category cannot disappear.
    if (await this.categories.isInUse(id)) {
      throw new ConflictException(
        'این دسته در تراکنش‌ها یا بودجه‌ها استفاده شده و قابل حذف نیست',
      );
    }
    await this.categories.delete(category);
  }
}
