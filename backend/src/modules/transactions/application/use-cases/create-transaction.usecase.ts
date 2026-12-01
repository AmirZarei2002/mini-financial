import { Inject, Injectable } from '@nestjs/common';
import { BudgetMonitor } from '@modules/budgets/application/services/budget-monitor.service';
import { ITransactionRepository, TRANSACTION_REPOSITORY } from '../../domain';
import { CreateTransactionDto } from '../dtos/create-transaction.dto';
import { TransactionReferencesService } from '../services/transaction-references.service';

/**
 * UC5 Add Expense / Income (FR3, FR7, FR11).
 * GRASP Controller: it only coordinates. Account creates the Transaction,
 * Category checks the type, the repository saves, BudgetMonitor raises alerts.
 */
@Injectable()
export class CreateTransactionUseCase {
  constructor(
    @Inject(TRANSACTION_REPOSITORY)
    private readonly transactions: ITransactionRepository,
    private readonly references: TransactionReferencesService,
    private readonly budgetMonitor: BudgetMonitor,
  ) {}

  async execute(userId: number, dto: CreateTransactionDto) {
    const account = await this.references.account(dto.account_id, userId);
    const category = await this.references.category(dto.category_id, userId);

    const transaction = account.recordTransaction(
      category,
      dto.type,
      dto.amount,
      dto.date,
      dto.description ?? null,
    );
    transaction.tagIds =
      (await this.references.tagIds(dto.tag_ids, userId)) ?? [];
    const saved = await this.transactions.save(transaction);

    return {
      ...saved.getDetails(),
      budget_alerts: await this.budgetMonitor.alertsFor(saved),
    };
  }
}
