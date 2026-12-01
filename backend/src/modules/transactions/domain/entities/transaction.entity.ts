import {
  TRANSACTION_TYPES,
  TransactionType,
} from '@common/constants/transaction-types.constant';
import { Rules } from '@common/utils/rules.util';
import type { AccountEntity } from '@modules/accounts/domain/entities/account.entity';
import type { CategoryEntity } from '@modules/categories/domain/entities/category.entity';

export class TransactionEntity {
  tagIds: number[] = [];
  accountName: string | null = null;
  categoryName: string | null = null;

  constructor(
    public id: number | null,
    public userId: number,
    public accountId: number,
    public categoryId: number,
    public type: TransactionType,
    public amount: number,
    public date: string,
    public description: string | null = null,
    public createdAt: string | null = null,
  ) {
    Rules.oneOf('type', type, TRANSACTION_TYPES); // R2
    Rules.positiveAmount('amount', amount); // R2
    Rules.date('date', date);
  }

  isExpense(): boolean {
    return this.type === 'expense';
  }

  /** Information Expert: how much this transaction changes its account's balance. */
  signedAmount(): number {
    return this.isExpense() ? -this.amount : this.amount;
  }

  /** Edit a transaction. The account and category passed in already belong to the user. */
  update(
    account: AccountEntity,
    category: CategoryEntity,
    type: string,
    amount: number,
    date: string,
    description: string | null,
  ): void {
    const checkedType = Rules.oneOf('type', type, TRANSACTION_TYPES);
    Rules.positiveAmount('amount', amount);
    Rules.date('date', date);
    category.assertCanClassify(checkedType); // R3

    this.accountId = account.id!;
    this.accountName = account.name;
    this.categoryId = category.id!;
    this.categoryName = category.name;
    this.type = checkedType;
    this.amount = amount;
    this.date = date;
    this.description = description;
  }

  getDetails() {
    return {
      id: this.id,
      account_id: this.accountId,
      account_name: this.accountName,
      category_id: this.categoryId,
      category_name: this.categoryName,
      type: this.type,
      amount: this.amount,
      date: this.date,
      description: this.description,
      tag_ids: this.tagIds,
      created_at: this.createdAt,
    };
  }

  toJSON() {
    return this.getDetails();
  }
}
