import { Inject, Injectable } from '@nestjs/common';
import { BudgetMonitor } from '@modules/budgets/application/services/budget-monitor.service';
import { ITransactionRepository, TRANSACTION_REPOSITORY } from '../../domain';
import { UpdateTransactionDto } from '../dtos/update-transaction.dto';
import { TransactionReferencesService } from '../services/transaction-references.service';
import { GetTransactionByIdUseCase } from './get-transaction-by-id.usecase';

@Injectable()
export class UpdateTransactionUseCase {
  constructor(
    @Inject(TRANSACTION_REPOSITORY)
    private readonly transactions: ITransactionRepository,
    private readonly getTransactionById: GetTransactionByIdUseCase,
    private readonly references: TransactionReferencesService,
    private readonly budgetMonitor: BudgetMonitor,
  ) {}

  async execute(id: number, userId: number, dto: UpdateTransactionDto) {
    const transaction = await this.getTransactionById.execute(id, userId);
    transaction.update(
      await this.references.account(
        dto.account_id ?? transaction.accountId,
        userId,
      ),
      await this.references.category(
        dto.category_id ?? transaction.categoryId,
        userId,
      ),
      dto.type ?? transaction.type,
      dto.amount ?? transaction.amount,
      dto.date ?? transaction.date,
      dto.description === undefined ? transaction.description : dto.description,
    );
    transaction.tagIds =
      (await this.references.tagIds(dto.tag_ids, userId)) ?? transaction.tagIds;
    const saved = await this.transactions.save(transaction);

    return {
      ...saved.getDetails(),
      budget_alerts: await this.budgetMonitor.alertsFor(saved),
    };
  }
}
