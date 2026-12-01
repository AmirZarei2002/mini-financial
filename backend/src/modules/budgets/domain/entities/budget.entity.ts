import { DomainException } from '@common/exceptions/domain.exception';
import { Rules } from '@common/utils/rules.util';

const toman = (n: number) => n.toLocaleString('en-US');

export class BudgetEntity {
  /** Expenses of this category inside the period, loaded with the budget. */
  spent = 0;
  categoryName: string | null = null;

  constructor(
    public id: number | null,
    public userId: number,
    public categoryId: number,
    public amount: number,
    public periodStart: string,
    public periodEnd: string,
    public createdAt: string | null = null,
  ) {
    this.setLimits(amount, periodStart, periodEnd);
  }

  setLimits(amount: number, periodStart: string, periodEnd: string): void {
    Rules.positiveAmount('amount', amount);
    Rules.date('period_start', periodStart);
    Rules.date('period_end', periodEnd);
    if (periodEnd < periodStart) {
      throw new DomainException(
        'پایان دوره باید بعد از شروع آن باشد',
        'period_end',
      );
    }
    this.amount = amount;
    this.periodStart = periodStart;
    this.periodEnd = periodEnd;
  }

  // ---- GRASP Information Expert: the budget owns its limit and spending, so it answers these. ----

  getSpent(): number {
    return this.spent;
  }

  getRemaining(): number {
    return this.amount - this.spent;
  }

  /** R6: over budget when spending in the period passes the limit. */
  isOverBudget(): boolean {
    return this.spent > this.amount;
  }

  usagePercent(): number {
    return Math.round((this.spent / this.amount) * 1000) / 10;
  }

  covers(date: string): boolean {
    return date >= this.periodStart && date <= this.periodEnd;
  }

  alertMessage(): string | null {
    if (!this.isOverBudget()) return null;
    return `هزینه دسته «${this.categoryName ?? this.categoryId}» از سقف بودجه ${toman(this.amount)} تومان عبور کرد (${toman(-this.getRemaining())} تومان بیشتر).`;
  }

  toJSON() {
    return {
      id: this.id,
      category_id: this.categoryId,
      category_name: this.categoryName,
      amount: this.amount,
      period_start: this.periodStart,
      period_end: this.periodEnd,
      spent: this.getSpent(),
      remaining: this.getRemaining(),
      usage_percent: this.usagePercent(),
      is_over_budget: this.isOverBudget(),
      alert: this.alertMessage(),
    };
  }
}
