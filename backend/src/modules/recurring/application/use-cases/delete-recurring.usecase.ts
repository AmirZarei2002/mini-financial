import { Inject, Injectable } from '@nestjs/common';
import { IRecurringRepository, RECURRING_REPOSITORY } from '../../domain';
import { GetRecurringByIdUseCase } from './get-recurring-by-id.usecase';

@Injectable()
export class DeleteRecurringUseCase {
  constructor(
    @Inject(RECURRING_REPOSITORY)
    private readonly recurring: IRecurringRepository,
    private readonly getRecurringById: GetRecurringByIdUseCase,
  ) {}

  async execute(id: number, userId: number): Promise<void> {
    await this.recurring.delete(
      await this.getRecurringById.execute(id, userId),
    );
  }
}
