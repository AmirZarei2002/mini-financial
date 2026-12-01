import { SavingsGoalEntity } from './savings-goal.entity';

describe('SavingsGoalEntity', () => {
  it('Expert: tracks its progress', () => {
    const goal = new SavingsGoalEntity(1, 7, 'لپ‌تاپ', 1_000_000, 250_000);
    expect(goal.getProgress()).toBe(25);
    goal.addSaving(750_000);
    expect([
      goal.getProgress(),
      goal.isAchieved,
      goal.getRemainingAmount(),
    ]).toEqual([100, true, 0]);
  });
});
