import { RecurringTransactionEntity } from './recurring-transaction.entity';

describe('RecurringTransactionEntity', () => {
  it('Creator: run() creates a Transaction and moves the schedule', () => {
    const rent = new RecurringTransactionEntity(
      1,
      7,
      2,
      9,
      'expense',
      8_000_000,
      'monthly',
      '2026-01-31',
      null,
      '2026-01-31',
    );
    const first = rent.run();
    expect([first.date, first.amount, rent.nextRunOn]).toEqual([
      '2026-01-31',
      8_000_000,
      '2026-02-28',
    ]);
    rent.run();
    expect(rent.nextRunOn).toBe('2026-03-31'); // keeps the original day after a short month
  });

  it('stops after its end date', () => {
    const item = new RecurringTransactionEntity(
      1,
      7,
      2,
      9,
      'expense',
      100,
      'weekly',
      '2026-11-01',
      '2026-11-10',
      '2026-11-08',
    );
    item.run();
    expect([item.isActive, item.isDue('2026-12-01')]).toEqual([false, false]);
  });
});
