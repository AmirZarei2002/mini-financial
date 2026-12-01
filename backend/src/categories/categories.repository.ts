import { Injectable } from '@nestjs/common';
import { Database } from '../database/database';
import { Category } from './category';

@Injectable()
export class CategoriesRepository {
  constructor(private readonly db: Database) {}

  /** A default category or one of the user's own. */
  findVisible(id: number, userId: number): Category | null {
    const row = this.db.get('SELECT * FROM categories WHERE id = ? AND (user_id IS NULL OR user_id = ?)', id, userId);
    return row ? this.hydrate(row) : null;
  }

  allVisibleTo(userId: number, type?: string): Category[] {
    const filter = type ? ' AND type = ?' : '';
    const params = type ? [userId, type] : [userId];
    return this.db.all(`SELECT * FROM categories WHERE (user_id IS NULL OR user_id = ?)${filter} ORDER BY type, user_id IS NOT NULL, id`, ...params).map((r) => this.hydrate(r));
  }

  /** R3: a category name may appear only once among the categories a user sees. */
  nameTaken(userId: number, name: string, exceptId: number | null = null): boolean {
    return !!this.db.get('SELECT 1 FROM categories WHERE (user_id IS NULL OR user_id = ?) AND name = ? AND id IS NOT ?', userId, name.trim(), exceptId);
  }

  /** True when transactions, budgets or recurring transactions still point at this category. */
  isInUse(id: number): boolean {
    const row = this.db.get<{ used: number }>(
      `SELECT EXISTS (SELECT 1 FROM transactions WHERE category_id = ?)
           OR EXISTS (SELECT 1 FROM budgets WHERE category_id = ?)
           OR EXISTS (SELECT 1 FROM recurring_transactions WHERE category_id = ?) AS used`,
      id, id, id,
    );
    return row!.used === 1;
  }

  save(c: Category): Category {
    if (c.id === null) {
      c.id = this.db.run('INSERT INTO categories (user_id, name, type, color) VALUES (?, ?, ?, ?)', c.userId, c.name, c.type, c.color);
    } else {
      this.db.run('UPDATE categories SET name = ?, color = ? WHERE id = ? AND user_id = ?', c.name, c.color, c.id, c.userId);
    }
    return c;
  }

  delete(c: Category): void {
    this.db.run('DELETE FROM categories WHERE id = ? AND user_id = ?', c.id, c.userId);
  }

  private hydrate(r: Record<string, any>): Category {
    return new Category(r.id, r.user_id, r.name, r.type, r.color, r.created_at);
  }
}
