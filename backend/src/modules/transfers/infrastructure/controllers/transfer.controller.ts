import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  Param,
  ParseIntPipe,
  Post,
} from '@nestjs/common';
import { UserId } from '@common/decorators/current-user.decorator';
import {
  CreateTransferDto,
  CreateTransferUseCase,
  DeleteTransferUseCase,
  GetTransferByIdUseCase,
  GetTransfersUseCase,
} from '@modules/transfers/application';

@Controller('transfers')
export class TransferController {
  constructor(
    private readonly getTransfersUseCase: GetTransfersUseCase,
    private readonly getTransferByIdUseCase: GetTransferByIdUseCase,
    private readonly createTransferUseCase: CreateTransferUseCase,
    private readonly deleteTransferUseCase: DeleteTransferUseCase,
  ) {}

  @Get()
  findAll(@UserId() userId: number) {
    return this.getTransfersUseCase.execute(userId);
  }

  @Get(':id')
  findOne(@UserId() userId: number, @Param('id', ParseIntPipe) id: number) {
    return this.getTransferByIdUseCase.execute(id, userId);
  }

  @Post()
  create(@UserId() userId: number, @Body() dto: CreateTransferDto) {
    return this.createTransferUseCase.execute(userId, dto);
  }

  @Delete(':id')
  @HttpCode(204)
  delete(@UserId() userId: number, @Param('id', ParseIntPipe) id: number) {
    return this.deleteTransferUseCase.execute(id, userId);
  }
}
