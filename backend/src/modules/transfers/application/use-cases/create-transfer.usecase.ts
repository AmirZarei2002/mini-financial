import { Inject, Injectable } from '@nestjs/common';
import { DomainException } from '@common/exceptions/domain.exception';
import {
  ACCOUNT_REPOSITORY,
  IAccountRepository,
} from '@modules/accounts/domain';
import {
  ITransferRepository,
  TRANSFER_REPOSITORY,
  TransferEntity,
} from '../../domain';
import { CreateTransferDto } from '../dtos/create-transfer.dto';

/** UC7 Transfer Between Accounts (FR6, R5). */
@Injectable()
export class CreateTransferUseCase {
  constructor(
    @Inject(TRANSFER_REPOSITORY)
    private readonly transfers: ITransferRepository,
    @Inject(ACCOUNT_REPOSITORY) private readonly accounts: IAccountRepository,
  ) {}

  async execute(
    userId: number,
    dto: CreateTransferDto,
  ): Promise<TransferEntity> {
    const from = await this.accounts.findForUser(dto.from_account_id, userId);
    if (!from) {
      throw new DomainException('حساب مبدأ پیدا نشد', 'from_account_id');
    }
    const to = await this.accounts.findForUser(dto.to_account_id, userId);
    if (!to) throw new DomainException('حساب مقصد پیدا نشد', 'to_account_id');

    // GRASP Creator: the source account builds the transfer and checks R5
    const transfer = from.transferTo(
      to,
      dto.amount,
      dto.date,
      dto.description ?? null,
    );
    return this.transfers.create(transfer);
  }
}
