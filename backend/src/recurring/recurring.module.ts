import { Module } from '@nestjs/common';
import { AccountsModule } from '../accounts/accounts.module';
import { CategoriesModule } from '../categories/categories.module';
import { TransactionsModule } from '../transactions/transactions.module';
import { RecurringScheduler } from './recurring-scheduler.service';
import { RecurringController } from './recurring.controller';
import { RecurringRepository } from './recurring.repository';

@Module({
  imports: [AccountsModule, CategoriesModule, TransactionsModule],
  controllers: [RecurringController],
  providers: [RecurringRepository, RecurringScheduler],
  exports: [RecurringRepository],
})
export class RecurringModule {}
