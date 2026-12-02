import { Inject, Injectable } from '@nestjs/common';
import {
  ITransactionRepository,
  TRANSACTION_REPOSITORY,
} from '@modules/transactions/domain';
import { ReportEntity } from '../../domain';

/** FR9: report for any date range. */
@Injectable()
export class GetPeriodReportUseCase {
  constructor(
    @Inject(TRANSACTION_REPOSITORY)
    private readonly transactions: ITransactionRepository,
  ) {}

  async execute(userId: number, from: string, to: string) {
    const list = await this.transactions.search(userId, { from, to });
    return new ReportEntity(userId, from, to, list);
  }
}
