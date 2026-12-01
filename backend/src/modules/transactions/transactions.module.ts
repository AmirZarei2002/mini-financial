import { Module } from '@nestjs/common';
import { AccountsModule } from '@modules/accounts/accounts.module';
import { BudgetsModule } from '@modules/budgets/budgets.module';
import { CategoriesModule } from '@modules/categories/categories.module';
import { TagsModule } from '@modules/tags/tags.module';
import {
  CreateTransactionUseCase,
  DeleteTransactionUseCase,
  GetTransactionByIdUseCase,
  SearchTransactionsUseCase,
  TransactionReferencesService,
  UpdateTransactionUseCase,
} from './application';
import { TRANSACTION_REPOSITORY } from './domain';
import { TransactionController, TransactionRepository } from './infrastructure';

@Module({
  imports: [AccountsModule, CategoriesModule, TagsModule, BudgetsModule],
  controllers: [TransactionController],
  providers: [
    // Repositories
    { provide: TRANSACTION_REPOSITORY, useClass: TransactionRepository },

    // Services
    TransactionReferencesService,

    // Use Cases
    SearchTransactionsUseCase,
    GetTransactionByIdUseCase,
    CreateTransactionUseCase,
    UpdateTransactionUseCase,
    DeleteTransactionUseCase,
  ],
  exports: [TRANSACTION_REPOSITORY, TransactionReferencesService],
})
export class TransactionsModule {}
