import { Injectable } from '@nestjs/common';
import { RecurringScheduler } from '../services/recurring-scheduler.service';
import { GetRecurringByIdUseCase } from './get-recurring-by-id.usecase';

/** Run the next occurrence now, even if it is not due yet. */
@Injectable()
export class RunRecurringUseCase {
  constructor(
    private readonly getRecurringById: GetRecurringByIdUseCase,
    private readonly scheduler: RecurringScheduler,
  ) {}

  async execute(id: number, userId: number) {
    const item = await this.getRecurringById.execute(id, userId);
    const transaction = await this.scheduler.runOnce(item);
    return { transaction, recurring: item };
  }
}
