import { Inject, Injectable, NotFoundException } from '@nestjs/common';
import {
  ITransferRepository,
  TRANSFER_REPOSITORY,
  TransferEntity,
} from '../../domain';

@Injectable()
export class GetTransferByIdUseCase {
  constructor(
    @Inject(TRANSFER_REPOSITORY)
    private readonly transfers: ITransferRepository,
  ) {}

  async execute(id: number, userId: number): Promise<TransferEntity> {
    const transfer = await this.transfers.findForUser(id, userId);
    if (!transfer) throw new NotFoundException('انتقال پیدا نشد');
    return transfer;
  }
}
