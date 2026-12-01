import { Module } from '@nestjs/common';
import { AccountsModule } from '../accounts/accounts.module';
import { TransfersController } from './transfers.controller';
import { TransfersRepository } from './transfers.repository';

@Module({
  imports: [AccountsModule],
  controllers: [TransfersController],
  providers: [TransfersRepository],
})
export class TransfersModule {}
