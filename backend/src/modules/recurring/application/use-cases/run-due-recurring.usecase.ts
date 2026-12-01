import { Injectable } from '@nestjs/common';
import { ClockService } from '@shared/services/clock.service';
import { RecurringScheduler } from '../services/recurring-scheduler.service';

/** UC12 Run Recurring Transactions: create every transaction that is due up to today. */
@Injectable()
export class RunDueRecurringUseCase {
  constructor(
    private readonly scheduler: RecurringScheduler,
    private readonly clock: ClockService,
  ) {}

  async execute(userId: number) {
    return {
      created: await this.scheduler.runDue(userId, this.clock.today()),
    };
  }
}
