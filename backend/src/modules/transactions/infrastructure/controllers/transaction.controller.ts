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
  CreateTransactionDto,
  CreateTransactionUseCase,
  DeleteTransactionUseCase,
  GetTransactionByIdUseCase,
  SearchTransactionsUseCase,
  TransactionQueryDto,
  UpdateTransactionDto,
  UpdateTransactionUseCase,
} from '@modules/transactions/application';

@Controller('transactions')
export class TransactionController {
  constructor(
    private readonly searchTransactionsUseCase: SearchTransactionsUseCase,
    private readonly getTransactionByIdUseCase: GetTransactionByIdUseCase,
    private readonly createTransactionUseCase: CreateTransactionUseCase,
    private readonly updateTransactionUseCase: UpdateTransactionUseCase,
    private readonly deleteTransactionUseCase: DeleteTransactionUseCase,
  ) {}

  @Get()
  findAll(@UserId() userId: number, @Query() query: TransactionQueryDto) {
    return this.searchTransactionsUseCase.execute(userId, query);
  }

  @Get(':id')
  findOne(@UserId() userId: number, @Param('id', ParseIntPipe) id: number) {
    return this.getTransactionByIdUseCase.execute(id, userId);
  }

  @Post()
  create(@UserId() userId: number, @Body() dto: CreateTransactionDto) {
    return this.createTransactionUseCase.execute(userId, dto);
  }

  @Put(':id')
  update(
    @UserId() userId: number,
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: UpdateTransactionDto,
  ) {
    return this.updateTransactionUseCase.execute(id, userId, dto);
  }

  @Delete(':id')
  @HttpCode(204)
  delete(@UserId() userId: number, @Param('id', ParseIntPipe) id: number) {
    return this.deleteTransactionUseCase.execute(id, userId);
  }
}
