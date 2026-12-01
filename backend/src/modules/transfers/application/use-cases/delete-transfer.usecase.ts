import { Inject, Injectable } from '@nestjs/common';
import { ITransferRepository, TRANSFER_REPOSITORY } from '../../domain';
import { GetTransferByIdUseCase } from './get-transfer-by-id.usecase';

@Injectable()
export class DeleteTransferUseCase {
  constructor(
    @Inject(TRANSFER_REPOSITORY)
    private readonly transfers: ITransferRepository,
    private readonly getTransferById: GetTransferByIdUseCase,
  ) {}

  async execute(id: number, userId: number): Promise<void> {
    await this.transfers.delete(await this.getTransferById.execute(id, userId));
  }
}
