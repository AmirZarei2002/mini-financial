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
  CreateGoalDto,
  CreateGoalUseCase,
  DeleteGoalUseCase,
  DepositDto,
  DepositToGoalUseCase,
  GetGoalByIdUseCase,
  GetGoalsUseCase,
  UpdateGoalDto,
  UpdateGoalUseCase,
} from '@modules/goals/application';

@Controller('goals')
export class GoalController {
  constructor(
    private readonly getGoalsUseCase: GetGoalsUseCase,
    private readonly getGoalByIdUseCase: GetGoalByIdUseCase,
    private readonly createGoalUseCase: CreateGoalUseCase,
    private readonly updateGoalUseCase: UpdateGoalUseCase,
    private readonly depositToGoalUseCase: DepositToGoalUseCase,
    private readonly deleteGoalUseCase: DeleteGoalUseCase,
  ) {}

  @Get()
  findAll(@UserId() userId: number) {
    return this.getGoalsUseCase.execute(userId);
  }

  @Get(':id')
  findOne(@UserId() userId: number, @Param('id', ParseIntPipe) id: number) {
    return this.getGoalByIdUseCase.execute(id, userId);
  }

  @Post()
  create(@UserId() userId: number, @Body() dto: CreateGoalDto) {
    return this.createGoalUseCase.execute(userId, dto);
  }

  @Put(':id')
  update(
    @UserId() userId: number,
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: UpdateGoalDto,
  ) {
    return this.updateGoalUseCase.execute(id, userId, dto);
  }

  @Post(':id/deposit')
  @HttpCode(200)
  deposit(
    @UserId() userId: number,
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: DepositDto,
  ) {
    return this.depositToGoalUseCase.execute(id, userId, dto);
  }

  @Delete(':id')
  @HttpCode(204)
  delete(@UserId() userId: number, @Param('id', ParseIntPipe) id: number) {
    return this.deleteGoalUseCase.execute(id, userId);
  }
}
