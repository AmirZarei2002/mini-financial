import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  Param,
  ParseIntPipe,
  Post,
  Put,
} from '@nestjs/common';
import { UserId } from '@common/decorators/current-user.decorator';
import {
  CreateTagUseCase,
  DeleteTagUseCase,
  GetTagByIdUseCase,
  GetTagsUseCase,
  TagDto,
  UpdateTagUseCase,
} from '@modules/tags/application';

@Controller('tags')
export class TagController {
  constructor(
    private readonly getTagsUseCase: GetTagsUseCase,
    private readonly getTagByIdUseCase: GetTagByIdUseCase,
    private readonly createTagUseCase: CreateTagUseCase,
    private readonly updateTagUseCase: UpdateTagUseCase,
    private readonly deleteTagUseCase: DeleteTagUseCase,
  ) {}

  @Get()
  findAll(@UserId() userId: number) {
    return this.getTagsUseCase.execute(userId);
  }

  @Get(':id')
  findOne(@UserId() userId: number, @Param('id', ParseIntPipe) id: number) {
    return this.getTagByIdUseCase.execute(id, userId);
  }

  @Post()
  create(@UserId() userId: number, @Body() dto: TagDto) {
    return this.createTagUseCase.execute(userId, dto);
  }

  @Put(':id')
  update(
    @UserId() userId: number,
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: TagDto,
  ) {
    return this.updateTagUseCase.execute(id, userId, dto);
  }

  @Delete(':id')
  @HttpCode(204)
  delete(@UserId() userId: number, @Param('id', ParseIntPipe) id: number) {
    return this.deleteTagUseCase.execute(id, userId);
  }
}
