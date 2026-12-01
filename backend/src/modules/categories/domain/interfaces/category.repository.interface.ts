import { CategoryEntity } from '../entities/category.entity';

export interface ICategoryRepository {
  /** A default category or one of the user's own. */
  findVisible(id: number, userId: number): Promise<CategoryEntity | null>;
  findAllVisible(userId: number, type?: string): Promise<CategoryEntity[]>;
  /** R3: a name may appear only once among the categories a user sees. */
  nameTaken(userId: number, name: string, exceptId?: number): Promise<boolean>;
  /** Transactions, budgets or recurring transactions still point at it. */
  isInUse(id: number): Promise<boolean>;
  create(category: CategoryEntity): Promise<CategoryEntity>;
  update(category: CategoryEntity): Promise<CategoryEntity>;
  delete(category: CategoryEntity): Promise<void>;
}
