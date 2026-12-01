import { DomainException } from '@common/exceptions/domain.exception';
import { Rules } from '@common/utils/rules.util';

export class SavingsGoalEntity {
  constructor(
    public id: number | null,
    public userId: number,
    public name: string,
    public targetAmount: number,
    public savedAmount = 0,
    public deadline: string | null = null,
    public isAchieved = false,
    public createdAt: string | null = null,
  ) {
    this.name = Rules.notBlank('name', name, 100);
    Rules.positiveAmount('target_amount', targetAmount);
    if (!Number.isSafeInteger(savedAmount) || savedAmount < 0) {
      throw new DomainException(
        'مبلغ پس‌انداز نمی‌تواند منفی باشد',
        'saved_amount',
      );
    }
    if (deadline !== null) Rules.date('deadline', deadline);
    this.refreshAchieved();
  }

  // ---- GRASP Information Expert: the goal holds target and saved amount, so it tracks progress. ----

  addSaving(amount: number): void {
    this.savedAmount += Rules.positiveAmount('amount', amount);
    this.refreshAchieved();
  }

  getProgress(): number {
    return Math.min(
      100,
      Math.round((this.savedAmount / this.targetAmount) * 1000) / 10,
    );
  }

  getRemainingAmount(): number {
    return Math.max(0, this.targetAmount - this.savedAmount);
  }

  /** `deadline: null` clears the deadline, `undefined` keeps it. */
  update(changes: {
    name?: string;
    targetAmount?: number;
    deadline?: string | null;
  }): void {
    if (changes.name !== undefined) {
      this.name = Rules.notBlank('name', changes.name, 100);
    }
    if (changes.targetAmount !== undefined) {
      this.targetAmount = Rules.positiveAmount(
        'target_amount',
        changes.targetAmount,
      );
    }
    if (changes.deadline !== undefined) {
      this.deadline =
        changes.deadline === null
          ? null
          : Rules.date('deadline', changes.deadline);
    }
    this.refreshAchieved();
  }

  private refreshAchieved(): void {
    this.isAchieved = this.savedAmount >= this.targetAmount;
  }

  toJSON() {
    return {
      id: this.id,
      name: this.name,
      target_amount: this.targetAmount,
      saved_amount: this.savedAmount,
      remaining_amount: this.getRemainingAmount(),
      progress_percent: this.getProgress(),
      deadline: this.deadline,
      is_achieved: this.isAchieved,
    };
  }
}
