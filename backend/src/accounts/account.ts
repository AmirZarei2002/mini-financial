import { DomainError } from '../common/domain-error';
import { Rules } from '../common/rules';
import { Category } from '../categories/category';
import { Transaction } from '../transactions/transaction';
import { Transfer } from '../transfers/transfer';

export const ACCOUNT_TYPES = ['cash', 'bank', 'card', 'wallet'] as const;
export type AccountType = (typeof ACCOUNT_TYPES)[number];

export class Account {
  // Totals loaded with the account, so it can work out its own balance.
  totalIncome = 0;
  totalExpense = 0;
  transfersIn = 0;
  transfersOut = 0;

  constructor(
    public id: number | null,
    public userId: number,
    public name: string,
    public type: AccountType,
    public initialBalance = 0,
    public isActive = true,
    public createdAt: string | null = null,
  ) {
    this.name = Rules.notBlank('name', name, 50);
    Rules.oneOf('type', type, ACCOUNT_TYPES);
  }

  /**
   * GRASP Information Expert + rule R4:
   * balance = initial balance + income - expenses + transfers in - transfers out.
   */
  getCurrentBalance(): number {
    return this.initialBalance + this.totalIncome - this.totalExpense + this.transfersIn - this.transfersOut;
  }

  /**
   * GRASP Creator: an Account "contains" Transactions (class diagram) and has the
   * owner and account id a new Transaction needs, so it creates it.
   */
  recordTransaction(category: Category, type: string, amount: number, date: string, description: string | null): Transaction {
    this.assertActive('account_id');
    if (!category.isVisibleTo(this.userId)) throw new DomainError('دسته پیدا نشد', 'category_id');
    category.assertCanClassify(type); // R3

    const transaction = new Transaction(null, this.userId, this.id!, category.id!, type as Transaction['type'], amount, date, description);
    transaction.accountName = this.name;
    transaction.categoryName = category.name;
    return transaction;
  }

  /** GRASP Creator: the source account creates the Transfer. Enforces R1 and R5. */
  transferTo(destination: Account, amount: number, date: string, description: string | null): Transfer {
    if (destination.id === this.id) throw new DomainError('حساب مبدأ و مقصد نباید یکی باشند', 'to_account_id');
    if (destination.userId !== this.userId) throw new DomainError('حساب مقصد پیدا نشد', 'to_account_id');
    this.assertActive('from_account_id');
    destination.assertActive('to_account_id');
    return new Transfer(null, this.userId, this.id!, destination.id!, amount, date, description);
  }

  update(changes: { name?: string; type?: string; initialBalance?: number; isActive?: boolean }): void {
    if (changes.name !== undefined) this.name = Rules.notBlank('name', changes.name, 50);
    if (changes.type !== undefined) this.type = Rules.oneOf('type', changes.type, ACCOUNT_TYPES);
    if (changes.initialBalance !== undefined) this.initialBalance = changes.initialBalance;
    if (changes.isActive !== undefined) this.isActive = changes.isActive;
  }

  private assertActive(field: string): void {
    if (!this.isActive) throw new DomainError(`حساب «${this.name}» غیرفعال است`, field);
  }

  toJSON() {
    return {
      id: this.id,
      name: this.name,
      type: this.type,
      initial_balance: this.initialBalance,
      current_balance: this.getCurrentBalance(),
      is_active: this.isActive,
      created_at: this.createdAt,
    };
  }
}
