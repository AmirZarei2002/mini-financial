import { AccountEntity } from '../entities/account.entity';

export interface IAccountRepository {
  /** R1: every lookup is scoped to the owner. */
  findForUser(id: number, userId: number): Promise<AccountEntity | null>;
  findAllForUser(userId: number): Promise<AccountEntity[]>;
  create(account: AccountEntity): Promise<AccountEntity>;
  update(account: AccountEntity): Promise<AccountEntity>;
  delete(account: AccountEntity): Promise<void>;
}
