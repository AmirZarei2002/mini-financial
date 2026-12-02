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
  Query,
} from '@nestjs/common';
import { UserId } from '@common/decorators/current-user.decorator';
import {
  BudgetQueryDto,
  CreateBudgetDto,
  CreateBudgetUseCase,
  DeleteBudgetUseCase,
  GetBudgetByIdUseCase,
  GetBudgetsUseCase,
  UpdateBudgetDto,
  UpdateBudgetUseCase,
} from '@modules/budgets/application';

@Controller('budgets')
export class BudgetController {
  constructor(
    private readonly getBudgetsUseCase: GetBudgetsUseCase,
    private readonly getBudgetByIdUseCase: GetBudgetByIdUseCase,
    private readonly createBudgetUseCase: CreateBudgetUseCase,
    private readonly updateBudgetUseCase: UpdateBudgetUseCase,
    private readonly deleteBudgetUseCase: DeleteBudgetUseCase,
  ) {}

  @Get()
  findAll(@UserId() userId: number, @Query() query: BudgetQueryDto) {
    return this.getBudgetsUseCase.execute(userId, query.active_on);
  }

  @Get(':id')
  findOne(@UserId() userId: number, @Param('id', ParseIntPipe) id: number) {
    return this.getBudgetByIdUseCase.execute(id, userId);
  }

  @Post()
  create(@UserId() userId: number, @Body() dto: CreateBudgetDto) {
    return this.createBudgetUseCase.execute(userId, dto);
  }

  @Put(':id')
  update(
    @UserId() userId: number,
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: UpdateBudgetDto,
  ) {
    return this.updateBudgetUseCase.execute(id, userId, dto);
  }

  @Delete(':id')
  @HttpCode(204)
  delete(@UserId() userId: number, @Param('id', ParseIntPipe) id: number) {
    return this.deleteBudgetUseCase.execute(id, userId);
  }
}
