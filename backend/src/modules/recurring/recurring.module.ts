import { Module } from '@nestjs/common';
import { TransactionsModule } from '@modules/transactions/transactions.module';
import {
  CreateRecurringUseCase,
  DeleteRecurringUseCase,
  GetRecurringByIdUseCase,
  GetRecurringUseCase,
  RecurringScheduler,
  RunDueRecurringUseCase,
  RunRecurringUseCase,
  SetRecurringActiveUseCase,
  UpdateRecurringUseCase,
} from './application';
import { RECURRING_REPOSITORY } from './domain';
import { RecurringController, RecurringRepository } from './infrastructure';

@Module({
  imports: [TransactionsModule],
  controllers: [RecurringController],
  providers: [
    // Repositories
    { provide: RECURRING_REPOSITORY, useClass: RecurringRepository },

    // Services
    RecurringScheduler,

    // Use Cases
    GetRecurringUseCase,
    GetRecurringByIdUseCase,
    CreateRecurringUseCase,
    UpdateRecurringUseCase,
    DeleteRecurringUseCase,
    SetRecurringActiveUseCase,
    RunRecurringUseCase,
    RunDueRecurringUseCase,
  ],
  exports: [RECURRING_REPOSITORY],
})
export class RecurringModule {}
