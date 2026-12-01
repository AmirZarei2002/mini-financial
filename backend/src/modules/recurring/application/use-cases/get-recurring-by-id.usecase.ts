import { Inject, Injectable, NotFoundException } from '@nestjs/common';
import {
  IRecurringRepository,
  RECURRING_REPOSITORY,
  RecurringTransactionEntity,
} from '../../domain';

@Injectable()
export class GetRecurringByIdUseCase {
  constructor(
    @Inject(RECURRING_REPOSITORY)
    private readonly recurring: IRecurringRepository,
  ) {}

  async execute(
    id: number,
    userId: number,
  ): Promise<RecurringTransactionEntity> {
    const item = await this.recurring.findForUser(id, userId);
    if (!item) throw new NotFoundException('تراکنش تکراری پیدا نشد');
    return item;
  }
}
