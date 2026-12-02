import { Inject, Injectable } from '@nestjs/common';
import { DomainException } from '@common/exceptions/domain.exception';
import {
  ACCOUNT_REPOSITORY,
  AccountEntity,
  IAccountRepository,
} from '@modules/accounts/domain';
import {
  CATEGORY_REPOSITORY,
  CategoryEntity,
  ICategoryRepository,
} from '@modules/categories/domain';
import { ITagRepository, TAG_REPOSITORY } from '@modules/tags/domain';

/**
 * Loads the account, category and tags a transaction points at, and makes sure
 * they belong to the user (R1). Shared by the create and update use cases.
 */
@Injectable()
export class TransactionReferencesService {
  constructor(
    @Inject(ACCOUNT_REPOSITORY) private readonly accounts: IAccountRepository,
    @Inject(CATEGORY_REPOSITORY)
    private readonly categories: ICategoryRepository,
    @Inject(TAG_REPOSITORY) private readonly tags: ITagRepository,
  ) {}

  async account(id: number, userId: number): Promise<AccountEntity> {
    const account = await this.accounts.findForUser(id, userId);
    if (!account) throw new DomainException('حساب پیدا نشد', 'account_id');
    return account;
  }

  async category(id: number, userId: number): Promise<CategoryEntity> {
    const category = await this.categories.findVisible(id, userId);
    if (!category) throw new DomainException('دسته پیدا نشد', 'category_id');
    return category;
  }

  async tagIds(
    ids: number[] | undefined,
    userId: number,
  ): Promise<number[] | undefined> {
    if (ids === undefined) return undefined;
    const unique = [...new Set(ids)];
    if ((await this.tags.missingIds(unique, userId)).length > 0) {
      throw new DomainException('برخی برچسب‌ها پیدا نشدند', 'tag_ids');
    }
    return unique;
  }
}
