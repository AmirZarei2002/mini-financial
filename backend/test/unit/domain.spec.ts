import { Account } from '../../src/accounts/account';
import { User } from '../../src/auth/user';
import { Budget } from '../../src/budgets/budget';
import { Category } from '../../src/categories/category';
import { DomainError } from '../../src/common/domain-error';
import { SavingsGoal } from '../../src/goals/savings-goal';
import { RecurringTransaction } from '../../src/recurring/recurring-transaction';
import { Report } from '../../src/reports/report';
import { Transaction } from '../../src/transactions/transaction';

/** Unit tests for the GRASP Information Experts and Creators (no database, no Nest). */
describe('Domain (Information Expert & Creator)', () => {
  const food = () => new Category(6, null, 'خوراک', 'expense');
  const salary = () => new Category(1, null, 'حقوق', 'income');

  it('Expert: Account computes its balance with rule R4', () => {
    const account = new Account(1, 7, 'بانک', 'bank', 1_000_000);
    Object.assign(account, { totalIncome: 500_000, totalExpense: 200_000, transfersIn: 50_000, transfersOut: 150_000 });
    expect(account.getCurrentBalance()).toBe(1_200_000);
  });

  it('Creator: Account creates the Transaction', () => {
    const t = new Account(3, 7, 'نقدی', 'cash').recordTransaction(food(), 'expense', 250_000, '2026-11-01', 'نان');
    expect([t.userId, t.accountId, t.categoryId, t.signedAmount()]).toEqual([7, 3, 6, -250_000]);
  });

  it('Creator rejects a category of the wrong type (R3)', () => {
    expect(() => new Account(3, 7, 'نقدی', 'cash').recordTransaction(salary(), 'expense', 1000, '2026-11-01', null)).toThrow(DomainError);
  });

  it('an inactive account cannot record transactions', () => {
    expect(() => new Account(3, 7, 'قدیمی', 'cash', 0, false).recordTransaction(food(), 'expense', 1000, '2026-11-01', null)).toThrow('غیرفعال');
  });

  it('R2: amount must be positive and type must be income or expense', () => {
    expect(() => new Transaction(null, 1, 1, 6, 'expense', 0, '2026-11-01')).toThrow('بزرگ‌تر از صفر');
    expect(() => new Transaction(null, 1, 1, 6, 'gift' as never, 100, '2026-11-01')).toThrow(DomainError);
  });

  it('R5: a transfer needs two different accounts', () => {
    const bank = new Account(2, 7, 'بانک', 'bank');
    expect(() => bank.transferTo(bank, 1000, '2026-11-01', null)).toThrow('نباید یکی باشند');
  });

  it("R1: cannot transfer to another user's account", () => {
    expect(() => new Account(2, 7, 'بانک', 'bank').transferTo(new Account(9, 8, 'بانک', 'bank'), 1000, '2026-11-01', null)).toThrow(DomainError);
  });

  it('Expert: Budget knows when it is over (R6)', () => {
    const budget = new Budget(1, 7, 6, 1_000_000, '2026-11-01', '2026-11-30');
    budget.spent = 1_200_000;
    expect([budget.isOverBudget(), budget.getRemaining(), budget.usagePercent()]).toEqual([true, -200_000, 120]);
    expect(budget.alertMessage()).not.toBeNull();
  });

  it('Creator: Category creates a Budget, only for expense categories', () => {
    expect(food().createBudget(7, 500_000, '2026-11-01', '2026-11-30').categoryId).toBe(6);
    expect(() => salary().createBudget(7, 500_000, '2026-11-01', '2026-11-30')).toThrow(DomainError);
  });

  it('Expert: SavingsGoal tracks its progress', () => {
    const goal = new SavingsGoal(1, 7, 'لپ‌تاپ', 1_000_000, 250_000);
    expect(goal.getProgress()).toBe(25);
    goal.addSaving(750_000);
    expect([goal.getProgress(), goal.isAchieved, goal.getRemainingAmount()]).toEqual([100, true, 0]);
  });

  it('Creator: RecurringTransaction.run() creates a Transaction and moves the schedule', () => {
    const rent = new RecurringTransaction(1, 7, 2, 9, 'expense', 8_000_000, 'monthly', '2026-01-31', null, '2026-01-31');
    const first = rent.run();
    expect([first.date, first.amount, rent.nextRunOn]).toEqual(['2026-01-31', 8_000_000, '2026-02-28']);
    rent.run();
    expect(rent.nextRunOn).toBe('2026-03-31'); // keeps the original day after a short month
  });

  it('a recurring transaction stops after its end date', () => {
    const item = new RecurringTransaction(1, 7, 2, 9, 'expense', 100, 'weekly', '2026-11-01', '2026-11-10', '2026-11-08');
    item.run();
    expect([item.isActive, item.isDue('2026-12-01')]).toEqual([false, false]);
  });

  it('Expert: Report computes totals and the category breakdown', () => {
    const t = (type: 'income' | 'expense', amount: number, cat: number, name: string) =>
      Object.assign(new Transaction(null, 7, 1, cat, type, amount, '2026-11-05'), { categoryName: name });
    const report = new Report(7, '2026-11-01', '2026-11-30', [
      t('income', 10_000_000, 1, 'حقوق'),
      t('expense', 3_000_000, 9, 'اجاره'),
      t('expense', 1_000_000, 6, 'خوراک'),
    ]);
    expect([report.getTotalIncome(), report.getTotalExpense(), report.getBalance()]).toEqual([10_000_000, 4_000_000, 6_000_000]);
    expect(report.getByCategory()[0]).toMatchObject({ category_name: 'اجاره', percent: 75 });
  });

  it('User.register() hashes the password and validates input', () => {
    const user = User.register('مریم', 'Maryam@Example.com', 'secret-pass');
    expect(user.email).toBe('maryam@example.com');
    expect(user.getPasswordHash()).not.toBe('secret-pass');
    expect(user.verifyPassword('secret-pass')).toBe(true);
    expect(() => User.register('مریم', 'not-an-email', 'secret-pass')).toThrow(DomainError);
    expect(() => User.register('مریم', 'm@example.com', 'short')).toThrow(DomainError);
  });
});
