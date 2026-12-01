import { Body, Controller, Delete, Get, HttpCode, Param, ParseIntPipe, Post, Put, Query } from '@nestjs/common';
import { ApiError } from '../common/api-exception.filter';
import { UserId } from '../common/auth.decorators';
import { CategoriesRepository } from './categories.repository';
import { CategoryQueryDto, CreateCategoryDto, UpdateCategoryDto } from './categories.dto';
import { Category, TransactionType } from './category';

/** GRASP Controller for UC4 Manage Categories (FR4, R3). */
@Controller('api/categories')
export class CategoriesController {
  constructor(private readonly categories: CategoriesRepository) {}

  @Get()
  index(@UserId() userId: number, @Query() query: CategoryQueryDto): Category[] {
    return this.categories.allVisibleTo(userId, query.type);
  }

  @Get(':id')
  show(@UserId() userId: number, @Param('id', ParseIntPipe) id: number): Category {
    return this.find(id, userId);
  }

  @Post()
  store(@UserId() userId: number, @Body() dto: CreateCategoryDto): Category {
    const category = new Category(null, userId, dto.name, dto.type as TransactionType, dto.color ?? null);
    this.assertNameFree(userId, category.name);
    return this.categories.save(category);
  }

  @Put(':id')
  update(@UserId() userId: number, @Param('id', ParseIntPipe) id: number, @Body() dto: UpdateCategoryDto): Category {
    const category = this.findEditable(id, userId);
    if (dto.name !== undefined) {
      category.rename(dto.name);
      this.assertNameFree(userId, category.name, category.id);
    }
    if (dto.color !== undefined) category.setColor(dto.color);
    return this.categories.save(category);
  }

  @Delete(':id')
  @HttpCode(204)
  destroy(@UserId() userId: number, @Param('id', ParseIntPipe) id: number): void {
    const category = this.findEditable(id, userId);
    // R3: every transaction needs a category, so a used category cannot disappear.
    if (this.categories.isInUse(category.id!)) throw ApiError.conflict('این دسته در تراکنش‌ها یا بودجه‌ها استفاده شده و قابل حذف نیست');
    this.categories.delete(category);
  }

  private find(id: number, userId: number): Category {
    const category = this.categories.findVisible(id, userId);
    if (!category) throw ApiError.notFound('دسته');
    return category;
  }

  private findEditable(id: number, userId: number): Category {
    const category = this.find(id, userId);
    if (!category.isEditableBy(userId)) throw new ApiError(403, 'دسته‌های پیش‌فرض قابل ویرایش یا حذف نیستند');
    return category;
  }

  private assertNameFree(userId: number, name: string, exceptId: number | null = null): void {
    if (this.categories.nameTaken(userId, name, exceptId)) throw ApiError.conflict(`دسته‌ای با نام «${name}» از قبل وجود دارد`);
  }
}
