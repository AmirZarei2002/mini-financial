import { Injectable } from '@nestjs/common';
import { Database } from '../database/database';
import { Tag } from './tag';

@Injectable()
export class TagsRepository {
  constructor(private readonly db: Database) {}

  findForUser(id: number, userId: number): Tag | null {
    const r = this.db.get('SELECT * FROM tags WHERE id = ? AND user_id = ?', id, userId);
    return r ? new Tag(r.id, r.user_id, r.name) : null;
  }

  allForUser(userId: number): Tag[] {
    return this.db.all('SELECT * FROM tags WHERE user_id = ? ORDER BY name', userId).map((r) => new Tag(r.id, r.user_id, r.name));
  }

  /** The ids in the list that do not belong to the user. */
  missingIds(ids: number[], userId: number): number[] {
    const owned = new Set(this.allForUser(userId).map((t) => t.id));
    return ids.filter((id) => !owned.has(id));
  }

  save(tag: Tag): Tag {
    if (tag.id === null) {
      tag.id = this.db.run('INSERT INTO tags (user_id, name) VALUES (?, ?)', tag.userId, tag.name);
    } else {
      this.db.run('UPDATE tags SET name = ? WHERE id = ? AND user_id = ?', tag.name, tag.id, tag.userId);
    }
    return tag;
  }

  delete(tag: Tag): void {
    this.db.run('DELETE FROM tags WHERE id = ? AND user_id = ?', tag.id, tag.userId);
  }
}
