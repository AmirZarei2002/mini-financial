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
  CreateRecurringDto,
  CreateRecurringUseCase,
  DeleteRecurringUseCase,
  GetRecurringByIdUseCase,
  GetRecurringUseCase,
  RunDueRecurringUseCase,
  RunRecurringUseCase,
  SetRecurringActiveUseCase,
  UpdateRecurringDto,
  UpdateRecurringUseCase,
} from '@modules/recurring/application';

@Controller('recurring')
export class RecurringController {
  constructor(
    private readonly getRecurringUseCase: GetRecurringUseCase,
    private readonly getRecurringByIdUseCase: GetRecurringByIdUseCase,
    private readonly createRecurringUseCase: CreateRecurringUseCase,
    private readonly updateRecurringUseCase: UpdateRecurringUseCase,
    private readonly deleteRecurringUseCase: DeleteRecurringUseCase,
    private readonly setRecurringActiveUseCase: SetRecurringActiveUseCase,
    private readonly runRecurringUseCase: RunRecurringUseCase,
    private readonly runDueRecurringUseCase: RunDueRecurringUseCase,
  ) {}

  @Post('run-due')
  @HttpCode(200)
  runDue(@UserId() userId: number) {
    return this.runDueRecurringUseCase.execute(userId);
  }

  @Get()
  findAll(@UserId() userId: number) {
    return this.getRecurringUseCase.execute(userId);
  }

  @Get(':id')
  findOne(@UserId() userId: number, @Param('id', ParseIntPipe) id: number) {
    return this.getRecurringByIdUseCase.execute(id, userId);
  }

  @Post()
  create(@UserId() userId: number, @Body() dto: CreateRecurringDto) {
    return this.createRecurringUseCase.execute(userId, dto);
  }

  @Put(':id')
  update(
    @UserId() userId: number,
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: UpdateRecurringDto,
  ) {
    return this.updateRecurringUseCase.execute(id, userId, dto);
  }

  @Delete(':id')
  @HttpCode(204)
  delete(@UserId() userId: number, @Param('id', ParseIntPipe) id: number) {
    return this.deleteRecurringUseCase.execute(id, userId);
  }

  @Post(':id/pause')
  @HttpCode(200)
  pause(@UserId() userId: number, @Param('id', ParseIntPipe) id: number) {
    return this.setRecurringActiveUseCase.execute(id, userId, false);
  }

  @Post(':id/resume')
  @HttpCode(200)
  resume(@UserId() userId: number, @Param('id', ParseIntPipe) id: number) {
    return this.setRecurringActiveUseCase.execute(id, userId, true);
  }

  @Post(':id/run')
  run(@UserId() userId: number, @Param('id', ParseIntPipe) id: number) {
    return this.runRecurringUseCase.execute(id, userId);
  }
}
