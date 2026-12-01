import { Body, Controller, Delete, Get, HttpCode, Param, ParseIntPipe, Post } from '@nestjs/common';
import { AccountsRepository } from '../accounts/accounts.repository';
import { ApiError } from '../common/api-exception.filter';
import { UserId } from '../common/auth.decorators';
import { Transfer } from './transfer';
import { CreateTransferDto } from './transfers.dto';
import { TransfersRepository } from './transfers.repository';

/** GRASP Controller for UC7 Transfer Between Accounts (FR6, R5). */
@Controller('api/transfers')
export class TransfersController {
  constructor(
    private readonly transfers: TransfersRepository,
    private readonly accounts: AccountsRepository,
  ) {}

  @Get()
  index(@UserId() userId: number): Transfer[] {
    return this.transfers.allForUser(userId);
  }

  @Get(':id')
  show(@UserId() userId: number, @Param('id', ParseIntPipe) id: number): Transfer {
    return this.find(id, userId);
  }

  @Post()
  store(@UserId() userId: number, @Body() dto: CreateTransferDto): Transfer {
    const from = this.accounts.findForUser(dto.from_account_id, userId);
    if (!from) throw ApiError.invalid('from_account_id', 'حساب مبدأ پیدا نشد');
    const to = this.accounts.findForUser(dto.to_account_id, userId);
    if (!to) throw ApiError.invalid('to_account_id', 'حساب مقصد پیدا نشد');

    const transfer = from.transferTo(to, dto.amount, dto.date, dto.description ?? null); // Creator
    return this.transfers.save(transfer);
  }

  @Delete(':id')
  @HttpCode(204)
  destroy(@UserId() userId: number, @Param('id', ParseIntPipe) id: number): void {
    this.transfers.delete(this.find(id, userId));
  }

  private find(id: number, userId: number): Transfer {
    const transfer = this.transfers.findForUser(id, userId);
    if (!transfer) throw ApiError.notFound('انتقال');
    return transfer;
  }
}
