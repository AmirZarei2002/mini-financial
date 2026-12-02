import { Inject, Injectable } from '@nestjs/common';
import {
  ITransferRepository,
  TRANSFER_REPOSITORY,
  TransferEntity,
} from '../../domain';

@Injectable()
export class GetTransfersUseCase {
  constructor(
    @Inject(TRANSFER_REPOSITORY)
    private readonly transfers: ITransferRepository,
  ) {}

  execute(userId: number): Promise<TransferEntity[]> {
    return this.transfers.findAllForUser(userId);
  }
}
