import {
  TRANSACTION_TYPES,
  TransactionType,
} from '@common/constants/transaction-types.constant';
import { DomainException } from '@common/exceptions/domain.exception';
import { Rules } from '@common/utils/rules.util';
import { BudgetEntity } from '@modules/budgets/domain/entities/budget.entity';

export class CategoryEntity {
  constructor(
    public id: number | null,
    public userId: number | null,
    public name: string,
    public type: TransactionType,
    public color: string | null = null,
    public createdAt: string | null = null,
  ) {
    this.name = Rules.notBlank('name', name, 50);
    Rules.oneOf('type', type, TRANSACTION_TYPES);
    this.setColor(color);
  }

  /** Default categories (user_id = NULL) are shared by every user and are read-only. */
  isDefault(): boolean {
    return this.userId === null;
  }

  isVisibleTo(userId: number): boolean {
    return this.isDefault() || this.userId === userId;
  }

  isEditableBy(userId: number): boolean {
    return this.userId === userId;
  }

  /** Information Expert: the category knows whether it fits an income or an expense. */
  canClassify(transactionType: string): boolean {
    return this.type === transactionType;
  }

  assertCanClassify(transactionType: string): void {
    if (!this.canClassify(transactionType)) {
      throw new DomainException(
        `دسته «${this.name}» برای تراکنش ${transactionType} نیست`,
        'category_id',
      );
    }
  }

  /**
   * GRASP Creator: Category "limits" Budget in the class diagram and holds the data
   * a budget needs (id, type, owner), so it creates the Budget.
   */
  createBudget(
    userId: number,
    amount: number,
    periodStart: string,
    periodEnd: string,
  ): BudgetEntity {
    if (!this.isVisibleTo(userId)) {
      throw new DomainException('دسته پیدا نشد', 'category_id');
    }
    if (!this.canClassify('expense')) {
      throw new DomainException(
        'بودجه فقط برای دسته‌های هزینه تعریف می‌شود',
        'category_id',
      );
    }
    const budget = new BudgetEntity(
      null,
      userId,
      this.id!,
      amount,
      periodStart,
      periodEnd,
    );
    budget.categoryName = this.name;
    return budget;
  }

  rename(name: string): void {
    this.name = Rules.notBlank('name', name, 50);
  }

  setColor(color: string | null): void {
    if (color !== null && !/^#[0-9a-fA-F]{6}$/.test(color)) {
      throw new DomainException('رنگ باید به شکل #RRGGBB باشد', 'color');
    }
    this.color = color;
  }

  toJSON() {
    return {
      id: this.id,
      name: this.name,
      type: this.type,
      color: this.color,
      is_default: this.isDefault(),
    };
  }
}
