import { Inject, Injectable } from '@nestjs/common';
import {
  IRecurringRepository,
  RECURRING_REPOSITORY,
  RecurringTransactionEntity,
} from '../../domain';

@Injectable()
export class GetRecurringUseCase {
  constructor(
    @Inject(RECURRING_REPOSITORY)
    private readonly recurring: IRecurringRepository,
  ) {}

  execute(userId: number): Promise<RecurringTransactionEntity[]> {
    return this.recurring.findAllForUser(userId);
  }
}
