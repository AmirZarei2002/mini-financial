import { Module } from '@nestjs/common';
import { AccountsModule } from '@modules/accounts/accounts.module';
import {
  CreateTransferUseCase,
  DeleteTransferUseCase,
  GetTransferByIdUseCase,
  GetTransfersUseCase,
} from './application';
import { TRANSFER_REPOSITORY } from './domain';
import { TransferController, TransferRepository } from './infrastructure';

@Module({
  imports: [AccountsModule],
  controllers: [TransferController],
  providers: [
    // Repositories
    { provide: TRANSFER_REPOSITORY, useClass: TransferRepository },

    // Use Cases
    GetTransfersUseCase,
    GetTransferByIdUseCase,
    CreateTransferUseCase,
    DeleteTransferUseCase,
  ],
})
export class TransfersModule {}
