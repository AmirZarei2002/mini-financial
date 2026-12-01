import {
  TRANSACTION_TYPES,
  TransactionType,
} from '@common/constants/transaction-types.constant';
import { DomainException } from '@common/exceptions/domain.exception';
import { addDays, addMonths } from '@common/utils/date.util';
import { Rules } from '@common/utils/rules.util';
import { TransactionEntity } from '@modules/transactions/domain/entities/transaction.entity';

export const FREQUENCIES = ['daily', 'weekly', 'monthly', 'yearly'] as const;
export type Frequency = (typeof FREQUENCIES)[number];

export class RecurringTransactionEntity {
  constructor(
    public id: number | null,
    public userId: number,
    public accountId: number,
    public categoryId: number,
    public type: TransactionType,
    public amount: number,
    public frequency: Frequency,
    public startOn: string,
    public endOn: string | null,
    public nextRunOn: string,
    public description: string | null = null,
    public isActive = true,
    public createdAt: string | null = null,
  ) {
    this.validate();
  }

  validate(): void {
    Rules.oneOf('type', this.type, TRANSACTION_TYPES);
    Rules.positiveAmount('amount', this.amount);
    Rules.oneOf('frequency', this.frequency, FREQUENCIES);
    Rules.date('start_on', this.startOn);
    Rules.date('next_run_on', this.nextRunOn);
    if (this.endOn !== null) {
      Rules.date('end_on', this.endOn);
      if (this.endOn < this.startOn) {
        throw new DomainException(
          'تاریخ پایان باید بعد از تاریخ شروع باشد',
          'end_on',
        );
      }
    }
  }

  /** Information Expert: it knows its schedule, so it knows when it is due. */
  isDue(today: string): boolean {
    return (
      this.isActive &&
      this.nextRunOn <= today &&
      (this.endOn === null || this.nextRunOn <= this.endOn)
    );
  }

  /**
   * GRASP Creator: RecurringTransaction "creates" Transaction in the class diagram and
   * has every value the new transaction needs, so it builds it, then moves its schedule forward.
   */
  run(): TransactionEntity {
    if (!this.isActive) {
      throw new DomainException('این تراکنش تکراری متوقف شده است', 'is_active');
    }
    const transaction = new TransactionEntity(
      null,
      this.userId,
      this.accountId,
      this.categoryId,
      this.type,
      this.amount,
      this.nextRunOn,
      this.description,
    );
    this.advance();
    return transaction;
  }

  pause(): void {
    this.isActive = false;
  }

  resume(): void {
    this.isActive = true;
  }

  private advance(): void {
    const anchorDay = Number(this.startOn.slice(8, 10));
    const next: Record<Frequency, () => string> = {
      daily: () => addDays(this.nextRunOn, 1),
      weekly: () => addDays(this.nextRunOn, 7),
      monthly: () => addMonths(this.nextRunOn, 1, anchorDay),
      yearly: () => addMonths(this.nextRunOn, 12, anchorDay),
    };
    this.nextRunOn = next[this.frequency]();
    if (this.endOn !== null && this.nextRunOn > this.endOn) {
      this.isActive = false;
    }
  }

  toJSON() {
    return {
      id: this.id,
      account_id: this.accountId,
      category_id: this.categoryId,
      type: this.type,
      amount: this.amount,
      frequency: this.frequency,
      start_on: this.startOn,
      end_on: this.endOn,
      next_run_on: this.nextRunOn,
      description: this.description,
      is_active: this.isActive,
    };
  }
}
