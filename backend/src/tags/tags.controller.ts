import { Body, Controller, Delete, Get, HttpCode, Param, ParseIntPipe, Post, Put } from '@nestjs/common';
import { ApiError } from '../common/api-exception.filter';
import { UserId } from '../common/auth.decorators';
import { Tag } from './tag';
import { TagDto } from './tags.dto';
import { TagsRepository } from './tags.repository';

/** GRASP Controller for tags (FR11). */
@Controller('api/tags')
export class TagsController {
  constructor(private readonly tags: TagsRepository) {}

  @Get()
  index(@UserId() userId: number): Tag[] {
    return this.tags.allForUser(userId);
  }

  @Get(':id')
  show(@UserId() userId: number, @Param('id', ParseIntPipe) id: number): Tag {
    return this.find(id, userId);
  }

  @Post()
  store(@UserId() userId: number, @Body() dto: TagDto): Tag {
    return this.tags.save(new Tag(null, userId, dto.name));
  }

  @Put(':id')
  update(@UserId() userId: number, @Param('id', ParseIntPipe) id: number, @Body() dto: TagDto): Tag {
    const tag = this.find(id, userId);
    tag.rename(dto.name);
    return this.tags.save(tag);
  }

  @Delete(':id')
  @HttpCode(204)
  destroy(@UserId() userId: number, @Param('id', ParseIntPipe) id: number): void {
    this.tags.delete(this.find(id, userId));
  }

  private find(id: number, userId: number): Tag {
    const tag = this.tags.findForUser(id, userId);
    if (!tag) throw ApiError.notFound('برچسب');
    return tag;
  }
}
