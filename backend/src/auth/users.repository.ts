import { Injectable } from '@nestjs/common';
import { Database } from '../database/database';
import { User } from './user';

type Row = { id: number; full_name: string; email: string; password_hash: string; currency: string; created_at: string };

/** GRASP Pure Fabrication: keeps SQL out of the User class. */
@Injectable()
export class UsersRepository {
  constructor(private readonly db: Database) {}

  find(id: number): User | null {
    return this.hydrate(this.db.get<Row>('SELECT * FROM users WHERE id = ?', id));
  }

  findByEmail(email: string): User | null {
    return this.hydrate(this.db.get<Row>('SELECT * FROM users WHERE email = ?', email.trim().toLowerCase()));
  }

  save(user: User): User {
    if (user.id === null) {
      const id = this.db.run('INSERT INTO users (full_name, email, password_hash, currency) VALUES (?, ?, ?, ?)', user.fullName, user.email, user.getPasswordHash(), user.currency);
      return this.find(id)!;
    }
    this.db.run('UPDATE users SET full_name = ?, currency = ? WHERE id = ?', user.fullName, user.currency, user.id);
    return user;
  }

  private hydrate(row?: Row): User | null {
    return row ? new User(row.id, row.full_name, row.email, row.password_hash, row.currency, row.created_at) : null;
  }
}
