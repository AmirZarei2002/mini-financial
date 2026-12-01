import { DomainError } from '../common/domain-error';
import { Rules } from '../common/rules';

export class Transfer {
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
    if (fromAccountId === toAccountId) throw new DomainError('حساب مبدأ و مقصد نباید یکی باشند', 'to_account_id'); // R5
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
