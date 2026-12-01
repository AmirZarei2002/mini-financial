import { TransferEntity } from '../entities/transfer.entity';

export interface ITransferRepository {
  findForUser(id: number, userId: number): Promise<TransferEntity | null>;
  findAllForUser(userId: number): Promise<TransferEntity[]>;
  create(transfer: TransferEntity): Promise<TransferEntity>;
  delete(transfer: TransferEntity): Promise<void>;
}
