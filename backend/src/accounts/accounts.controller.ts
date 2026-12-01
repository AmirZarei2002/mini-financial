import { Body, Controller, Delete, Get, HttpCode, Param, ParseIntPipe, Post, Put } from '@nestjs/common';
import { ApiError } from '../common/api-exception.filter';
import { UserId } from '../common/auth.decorators';
import { Account, AccountType } from './account';
import { CreateAccountDto, UpdateAccountDto } from './accounts.dto';
import { AccountsRepository } from './accounts.repository';

/** GRASP Controller for UC3 Manage Accounts and UC6 View Balance (FR2). */
@Controller('api/accounts')
export class AccountsController {
  constructor(private readonly accounts: AccountsRepository) {}

  @Get()
  index(@UserId() userId: number): Account[] {
    return this.accounts.allForUser(userId);
  }

  @Get(':id')
  show(@UserId() userId: number, @Param('id', ParseIntPipe) id: number): Account {
    return this.find(id, userId);
  }

  @Post()
  store(@UserId() userId: number, @Body() dto: CreateAccountDto): Account {
    return this.accounts.save(new Account(null, userId, dto.name, dto.type as AccountType, dto.initial_balance ?? 0));
  }

  @Put(':id')
  update(@UserId() userId: number, @Param('id', ParseIntPipe) id: number, @Body() dto: UpdateAccountDto): Account {
    const account = this.find(id, userId);
    account.update({ name: dto.name, type: dto.type, initialBalance: dto.initial_balance, isActive: dto.is_active });
    return this.accounts.save(account);
  }

  @Delete(':id')
  @HttpCode(204)
  destroy(@UserId() userId: number, @Param('id', ParseIntPipe) id: number): void {
    this.accounts.delete(this.find(id, userId));
  }

  private find(id: number, userId: number): Account {
    const account = this.accounts.findForUser(id, userId);
    if (!account) throw ApiError.notFound('حساب');
    return account;
  }
}
