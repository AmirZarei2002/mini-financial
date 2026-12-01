import { BudgetEntity } from './budget.entity';

describe('BudgetEntity', () => {
  it('Expert: knows when it is over the limit (R6)', () => {
    const budget = new BudgetEntity(
      1,
      7,
      6,
      1_000_000,
      '2026-11-01',
      '2026-11-30',
    );
    budget.spent = 1_200_000;
    expect([
      budget.isOverBudget(),
      budget.getRemaining(),
      budget.usagePercent(),
    ]).toEqual([true, -200_000, 120]);
    expect(budget.alertMessage()).toContain('200,000');
  });

  it('the period end cannot be before its start', () => {
    expect(
      () => new BudgetEntity(1, 7, 6, 1000, '2026-11-30', '2026-11-01'),
    ).toThrow('پایان دوره');
  });
});
