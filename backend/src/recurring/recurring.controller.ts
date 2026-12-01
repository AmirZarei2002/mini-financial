import { Body, Controller, Delete, Get, HttpCode, Param, ParseIntPipe, Post, Put } from '@nestjs/common';
import { AccountsRepository } from '../accounts/accounts.repository';
import { CategoriesRepository } from '../categories/categories.repository';
import { TransactionType } from '../categories/category';
import { ApiError } from '../common/api-exception.filter';
import { UserId } from '../common/auth.decorators';
import { Clock } from '../common/clock';
import { Frequency, RecurringTransaction } from './recurring-transaction';
import { RecurringScheduler } from './recurring-scheduler.service';
import { CreateRecurringDto, UpdateRecurringDto } from './recurring.dto';
import { RecurringRepository } from './recurring.repository';

/** GRASP Controller for FR10 / UC12 Run Recurring Transactions. */
@Controller('api/recurring')
export class RecurringController {
  constructor(
    private readonly recurring: RecurringRepository,
    private readonly accounts: AccountsRepository,
    private readonly categories: CategoriesRepository,
    private readonly scheduler: RecurringScheduler,
    private readonly clock: Clock,
  ) {}

  /** UC12: create every transaction that is due up to today. */
  @Post('run-due')
  @HttpCode(200)
  runDue(@UserId() userId: number) {
    return { created: this.scheduler.runDue(userId, this.clock.today()) };
  }

  @Get()
  index(@UserId() userId: number): RecurringTransaction[] {
    return this.recurring.allForUser(userId);
  }

  @Get(':id')
  show(@UserId() userId: number, @Param('id', ParseIntPipe) id: number): RecurringTransaction {
    return this.find(id, userId);
  }

  @Post()
  store(@UserId() userId: number, @Body() dto: CreateRecurringDto): RecurringTransaction {
    this.checkAccountAndCategory(userId, dto.account_id, dto.category_id, dto.type);
    const item = new RecurringTransaction(
      null, userId, dto.account_id, dto.category_id, dto.type as TransactionType, dto.amount,
      dto.frequency as Frequency, dto.start_on, dto.end_on ?? null, dto.start_on, dto.description ?? null,
    );
    return this.recurring.save(item);
  }

  @Put(':id')
  update(@UserId() userId: number, @Param('id', ParseIntPipe) id: number, @Body() dto: UpdateRecurringDto): RecurringTransaction {
    const item = this.find(id, userId);
    item.type = (dto.type ?? item.type) as TransactionType;
    item.accountId = dto.account_id ?? item.accountId;
    item.categoryId = dto.category_id ?? item.categoryId;
    this.checkAccountAndCategory(userId, item.accountId, item.categoryId, item.type);
    item.amount = dto.amount ?? item.amount;
    item.frequency = (dto.frequency ?? item.frequency) as Frequency;
    item.nextRunOn = dto.next_run_on ?? item.nextRunOn;
    if (dto.end_on !== undefined) item.endOn = dto.end_on;
    if (dto.description !== undefined) item.description = dto.description;
    item.validate();
    return this.recurring.save(item);
  }

  @Delete(':id')
  @HttpCode(204)
  destroy(@UserId() userId: number, @Param('id', ParseIntPipe) id: number): void {
    this.recurring.delete(this.find(id, userId));
  }

  @Post(':id/pause')
  @HttpCode(200)
  pause(@UserId() userId: number, @Param('id', ParseIntPipe) id: number): RecurringTransaction {
    const item = this.find(id, userId);
    item.pause();
    return this.recurring.save(item);
  }

  @Post(':id/resume')
  @HttpCode(200)
  resume(@UserId() userId: number, @Param('id', ParseIntPipe) id: number): RecurringTransaction {
    const item = this.find(id, userId);
    item.resume();
    return this.recurring.save(item);
  }

  /** Run the next occurrence now, even if it is not due yet. */
  @Post(':id/run')
  run(@UserId() userId: number, @Param('id', ParseIntPipe) id: number) {
    const item = this.find(id, userId);
    const transaction = this.scheduler.runOnce(item);
    return { transaction, recurring: item };
  }

  private find(id: number, userId: number): RecurringTransaction {
    const item = this.recurring.findForUser(id, userId);
    if (!item) throw ApiError.notFound('تراکنش تکراری');
    return item;
  }

  private checkAccountAndCategory(userId: number, accountId: number, categoryId: number, type: string): void {
    if (!this.accounts.findForUser(accountId, userId)) throw ApiError.invalid('account_id', 'حساب پیدا نشد');
    const category = this.categories.findVisible(categoryId, userId);
    if (!category) throw ApiError.invalid('category_id', 'دسته پیدا نشد');
    category.assertCanClassify(type);
  }
}
