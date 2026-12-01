import { DomainException } from '@common/exceptions/domain.exception';
import { Rules } from '@common/utils/rules.util';
import type { TransactionEntity } from '@modules/transactions/domain/entities/transaction.entity';

export interface CategoryTotal {
  category_id: number;
  category_name: string | null;
  total: number;
  percent: number;
}

/**
 * GRASP Information Expert: the report holds the transactions of a period,
 * so it computes the totals and the per-category breakdown itself.
 */
export class ReportEntity {
  constructor(
    readonly userId: number,
    readonly startDate: string,
    readonly endDate: string,
    private readonly transactions: TransactionEntity[],
  ) {
    Rules.date('from', startDate);
    Rules.date('to', endDate);
    if (endDate < startDate) {
      throw new DomainException('پایان بازه باید بعد از شروع آن باشد', 'to');
    }
  }

  getTotalIncome(): number {
    return this.sum('income');
  }

  getTotalExpense(): number {
    return this.sum('expense');
  }

  getBalance(): number {
    return this.getTotalIncome() - this.getTotalExpense();
  }

  getByCategory(type: 'income' | 'expense' = 'expense'): CategoryTotal[] {
    const groups = new Map<number, CategoryTotal>();
    for (const t of this.transactions.filter((x) => x.type === type)) {
      const group = groups.get(t.categoryId) ?? {
        category_id: t.categoryId,
        category_name: t.categoryName,
        total: 0,
        percent: 0,
      };
      group.total += t.amount;
      groups.set(t.categoryId, group);
    }
    const grandTotal = this.sum(type);
    return [...groups.values()]
      .map((g) => ({
        ...g,
        percent:
          grandTotal > 0 ? Math.round((g.total / grandTotal) * 1000) / 10 : 0,
      }))
      .sort((a, b) => b.total - a.total);
  }

  generate() {
    return {
      from: this.startDate,
      to: this.endDate,
      total_income: this.getTotalIncome(),
      total_expense: this.getTotalExpense(),
      balance: this.getBalance(),
      transaction_count: this.transactions.length,
      expense_by_category: this.getByCategory('expense'),
      income_by_category: this.getByCategory('income'),
    };
  }

  private sum(type: string): number {
    return this.transactions
      .filter((t) => t.type === type)
      .reduce((total, t) => total + t.amount, 0);
  }
}
