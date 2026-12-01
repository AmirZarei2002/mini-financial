import { TransactionEntity } from '@modules/transactions/domain/entities/transaction.entity';
import { ReportEntity } from './report.entity';

describe('ReportEntity', () => {
  it('Expert: computes totals and the category breakdown', () => {
    const t = (
      type: 'income' | 'expense',
      amount: number,
      category: number,
      name: string,
    ) =>
      Object.assign(
        new TransactionEntity(null, 7, 1, category, type, amount, '2026-11-05'),
        { categoryName: name },
      );
    const report = new ReportEntity(7, '2026-11-01', '2026-11-30', [
      t('income', 10_000_000, 1, 'حقوق'),
      t('expense', 3_000_000, 9, 'اجاره'),
      t('expense', 1_000_000, 6, 'خوراک'),
    ]);
    expect([
      report.getTotalIncome(),
      report.getTotalExpense(),
      report.getBalance(),
    ]).toEqual([10_000_000, 4_000_000, 6_000_000]);
    expect(report.getByCategory()[0]).toMatchObject({
      category_name: 'اجاره',
      percent: 75,
    });
  });
});
