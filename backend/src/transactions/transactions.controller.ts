import { Body, Controller, Delete, Get, HttpCode, Param, ParseIntPipe, Post, Put, Query } from '@nestjs/common';
import { Account } from '../accounts/account';
import { AccountsRepository } from '../accounts/accounts.repository';
import { BudgetMonitor } from '../budgets/budget-monitor.service';
import { CategoriesRepository } from '../categories/categories.repository';
import { Category } from '../categories/category';
import { ApiError } from '../common/api-exception.filter';
import { UserId } from '../common/auth.decorators';
import { TagsRepository } from '../tags/tags.repository';
import { Transaction } from './transaction';
import { CreateTransactionDto, TransactionQueryDto, UpdateTransactionDto } from './transactions.dto';
import { TransactionsRepository } from './transactions.repository';

/**
 * GRASP Controller for UC5 Add Expense/Income and UC11 Search (FR3, FR5, FR11).
 * It only coordinates: Account creates the Transaction, Category checks the type,
 * the repository saves, BudgetMonitor raises alerts.
 */
@Controller('api/transactions')
export class TransactionsController {
  constructor(
    private readonly transactions: TransactionsRepository,
    private readonly accounts: AccountsRepository,
    private readonly categories: CategoriesRepository,
    private readonly tags: TagsRepository,
    private readonly budgetMonitor: BudgetMonitor,
  ) {}

  @Get()
  index(@UserId() userId: number, @Query() q: TransactionQueryDto): Transaction[] {
    return this.transactions.search(userId, {
      type: q.type,
      accountId: q.account_id,
      categoryId: q.category_id,
      tagId: q.tag_id,
      from: q.from,
      to: q.to,
      minAmount: q.min_amount,
      maxAmount: q.max_amount,
      search: q.q,
    });
  }

  @Get(':id')
  show(@UserId() userId: number, @Param('id', ParseIntPipe) id: number): Transaction {
    return this.find(id, userId);
  }

  @Post()
  store(@UserId() userId: number, @Body() dto: CreateTransactionDto) {
    const account = this.ownedAccount(dto.account_id, userId);
    const category = this.visibleCategory(dto.category_id, userId);

    const transaction = account.recordTransaction(category, dto.type, dto.amount, dto.date, dto.description ?? null); // Creator
    transaction.tagIds = this.ownedTagIds(dto.tag_ids, userId) ?? [];
    const saved = this.transactions.save(transaction);

    return { ...saved.getDetails(), budget_alerts: this.budgetMonitor.alertsFor(saved) };
  }

  @Put(':id')
  update(@UserId() userId: number, @Param('id', ParseIntPipe) id: number, @Body() dto: UpdateTransactionDto) {
    const transaction = this.find(id, userId);
    transaction.update(
      this.ownedAccount(dto.account_id ?? transaction.accountId, userId),
      this.visibleCategory(dto.category_id ?? transaction.categoryId, userId),
      dto.type ?? transaction.type,
      dto.amount ?? transaction.amount,
      dto.date ?? transaction.date,
      dto.description === undefined ? transaction.description : dto.description,
    );
    transaction.tagIds = this.ownedTagIds(dto.tag_ids, userId) ?? transaction.tagIds;
    const saved = this.transactions.save(transaction);

    return { ...saved.getDetails(), budget_alerts: this.budgetMonitor.alertsFor(saved) };
  }

  @Delete(':id')
  @HttpCode(204)
  destroy(@UserId() userId: number, @Param('id', ParseIntPipe) id: number): void {
    this.transactions.delete(this.find(id, userId));
  }

  private find(id: number, userId: number): Transaction {
    const transaction = this.transactions.findForUser(id, userId);
    if (!transaction) throw ApiError.notFound('تراکنش');
    return transaction;
  }

  private ownedAccount(id: number, userId: number): Account {
    const account = this.accounts.findForUser(id, userId);
    if (!account) throw ApiError.invalid('account_id', 'حساب پیدا نشد');
    return account;
  }

  private visibleCategory(id: number, userId: number): Category {
    const category = this.categories.findVisible(id, userId);
    if (!category) throw ApiError.invalid('category_id', 'دسته پیدا نشد');
    return category;
  }

  private ownedTagIds(ids: number[] | undefined, userId: number): number[] | undefined {
    if (ids === undefined) return undefined;
    const unique = [...new Set(ids)];
    if (this.tags.missingIds(unique, userId).length > 0) throw ApiError.invalid('tag_ids', 'برخی برچسب‌ها پیدا نشدند');
    return unique;
  }
}
