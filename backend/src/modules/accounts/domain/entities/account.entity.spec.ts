import { DomainException } from '@common/exceptions/domain.exception';
import { CategoryEntity } from '@modules/categories/domain/entities/category.entity';
import { AccountEntity } from './account.entity';

describe('AccountEntity', () => {
  const food = () => new CategoryEntity(6, null, 'خوراک', 'expense');
  const salary = () => new CategoryEntity(1, null, 'حقوق', 'income');

  it('Expert: computes its balance with rule R4', () => {
    const account = new AccountEntity(1, 7, 'بانک', 'bank', 1_000_000);
    Object.assign(account, {
      totalIncome: 500_000,
      totalExpense: 200_000,
      transfersIn: 50_000,
      transfersOut: 150_000,
    });
    expect(account.getCurrentBalance()).toBe(1_200_000);
  });

  it('Creator: creates the Transaction', () => {
    const t = new AccountEntity(3, 7, 'نقدی', 'cash').recordTransaction(
      food(),
      'expense',
      250_000,
      '2026-11-01',
      'نان',
    );
    expect([t.userId, t.accountId, t.categoryId, t.signedAmount()]).toEqual([
      7, 3, 6, -250_000,
    ]);
  });

  it('R3: rejects a category of the wrong type', () => {
    const account = new AccountEntity(3, 7, 'نقدی', 'cash');
    expect(() =>
      account.recordTransaction(salary(), 'expense', 1000, '2026-11-01', null),
    ).toThrow(DomainException);
  });

  it('an inactive account cannot record transactions', () => {
    const account = new AccountEntity(3, 7, 'قدیمی', 'cash', 0, false);
    expect(() =>
      account.recordTransaction(food(), 'expense', 1000, '2026-11-01', null),
    ).toThrow('غیرفعال');
  });

  it('R5: a transfer needs two different accounts', () => {
    const bank = new AccountEntity(2, 7, 'بانک', 'bank');
    expect(() => bank.transferTo(bank, 1000, '2026-11-01', null)).toThrow(
      'نباید یکی باشند',
    );
  });

  it("R1: cannot transfer to another user's account", () => {
    const mine = new AccountEntity(2, 7, 'بانک', 'bank');
    const theirs = new AccountEntity(9, 8, 'بانک', 'bank');
    expect(() => mine.transferTo(theirs, 1000, '2026-11-01', null)).toThrow(
      DomainException,
    );
  });
});
