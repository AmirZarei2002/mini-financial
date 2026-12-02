import { DomainException } from '@common/exceptions/domain.exception';
import { Rules } from '@common/utils/rules.util';

export class TransferEntity {
  constructor(
    public id: number | null,
    public userId: number,
    public fromAccountId: number,
    public toAccountId: number,
    public amount: number,
    public date: string,
    public description: string | null = null,
    public createdAt: string | null = null,
  ) {
    if (fromAccountId === toAccountId) {
      // R5
      throw new DomainException(
        'حساب مبدأ و مقصد نباید یکی باشند',
        'to_account_id',
      );
    }
    Rules.positiveAmount('amount', amount);
    Rules.date('date', date);
  }

  toJSON() {
    return {
      id: this.id,
      from_account_id: this.fromAccountId,
      to_account_id: this.toAccountId,
      amount: this.amount,
      date: this.date,
      description: this.description,
      created_at: this.createdAt,
    };
  }
}
