import { Inject, Injectable } from '@nestjs/common';
import {
  IRecurringRepository,
  RECURRING_REPOSITORY,
  RecurringTransactionEntity,
} from '../../domain';
import { GetRecurringByIdUseCase } from './get-recurring-by-id.usecase';

/** Pause or resume a recurring transaction. */
@Injectable()
export class SetRecurringActiveUseCase {
  constructor(
    @Inject(RECURRING_REPOSITORY)
    private readonly recurring: IRecurringRepository,
    private readonly getRecurringById: GetRecurringByIdUseCase,
  ) {}

  async execute(
    id: number,
    userId: number,
    active: boolean,
  ): Promise<RecurringTransactionEntity> {
    const item = await this.getRecurringById.execute(id, userId);
    if (active) item.resume();
    else item.pause();
    return this.recurring.update(item);
  }
}
