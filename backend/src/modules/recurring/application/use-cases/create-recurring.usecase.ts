import { Inject, Injectable } from '@nestjs/common';
import { TransactionType } from '@common/constants/transaction-types.constant';
import { TransactionReferencesService } from '@modules/transactions/application/services/transaction-references.service';
import {
  Frequency,
  IRecurringRepository,
  RECURRING_REPOSITORY,
  RecurringTransactionEntity,
} from '../../domain';
import { CreateRecurringDto } from '../dtos/create-recurring.dto';

/** FR10: define a recurring transaction (rent, salary, subscription, ...). */
@Injectable()
export class CreateRecurringUseCase {
  constructor(
    @Inject(RECURRING_REPOSITORY)
    private readonly recurring: IRecurringRepository,
    private readonly references: TransactionReferencesService,
  ) {}

  async execute(
    userId: number,
    dto: CreateRecurringDto,
  ): Promise<RecurringTransactionEntity> {
    await this.references.account(dto.account_id, userId);
    const category = await this.references.category(dto.category_id, userId);
    category.assertCanClassify(dto.type);

    const item = new RecurringTransactionEntity(
      null,
      userId,
      dto.account_id,
      dto.category_id,
      dto.type as TransactionType,
      dto.amount,
      dto.frequency as Frequency,
      dto.start_on,
      dto.end_on ?? null,
      dto.start_on,
      dto.description ?? null,
    );
    return this.recurring.create(item);
  }
}
