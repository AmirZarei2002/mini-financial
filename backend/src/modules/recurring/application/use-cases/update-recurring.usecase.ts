import { Inject, Injectable } from '@nestjs/common';
import { TransactionType } from '@common/constants/transaction-types.constant';
import { TransactionReferencesService } from '@modules/transactions/application/services/transaction-references.service';
import {
  Frequency,
  IRecurringRepository,
  RECURRING_REPOSITORY,
  RecurringTransactionEntity,
} from '../../domain';
import { UpdateRecurringDto } from '../dtos/update-recurring.dto';
import { GetRecurringByIdUseCase } from './get-recurring-by-id.usecase';

@Injectable()
export class UpdateRecurringUseCase {
  constructor(
    @Inject(RECURRING_REPOSITORY)
    private readonly recurring: IRecurringRepository,
    private readonly getRecurringById: GetRecurringByIdUseCase,
    private readonly references: TransactionReferencesService,
  ) {}

  async execute(
    id: number,
    userId: number,
    dto: UpdateRecurringDto,
  ): Promise<RecurringTransactionEntity> {
    const item = await this.getRecurringById.execute(id, userId);
    item.type = (dto.type ?? item.type) as TransactionType;
    item.accountId = dto.account_id ?? item.accountId;
    item.categoryId = dto.category_id ?? item.categoryId;
    await this.references.account(item.accountId, userId);
    (await this.references.category(item.categoryId, userId)).assertCanClassify(
      item.type,
    );
    item.amount = dto.amount ?? item.amount;
    item.frequency = (dto.frequency ?? item.frequency) as Frequency;
    item.nextRunOn = dto.next_run_on ?? item.nextRunOn;
    if (dto.end_on !== undefined) item.endOn = dto.end_on;
    if (dto.description !== undefined) item.description = dto.description;
    item.validate();
    return this.recurring.update(item);
  }
}
