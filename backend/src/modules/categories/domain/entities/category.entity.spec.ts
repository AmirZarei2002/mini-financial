import { DomainException } from '@common/exceptions/domain.exception';
import { CategoryEntity } from './category.entity';

describe('CategoryEntity', () => {
  it('Creator: creates a Budget, only for expense categories', () => {
    const food = new CategoryEntity(6, null, 'خوراک', 'expense');
    const salary = new CategoryEntity(1, null, 'حقوق', 'income');
    expect(
      food.createBudget(7, 500_000, '2026-11-01', '2026-11-30').categoryId,
    ).toBe(6);
    expect(() =>
      salary.createBudget(7, 500_000, '2026-11-01', '2026-11-30'),
    ).toThrow(DomainException);
  });

  it('default categories are visible to everyone but editable by no one', () => {
    const food = new CategoryEntity(6, null, 'خوراک', 'expense');
    expect([food.isVisibleTo(1), food.isEditableBy(1)]).toEqual([true, false]);
  });
});
