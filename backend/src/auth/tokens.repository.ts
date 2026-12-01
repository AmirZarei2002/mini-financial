import { Injectable } from '@nestjs/common';
import { createHash } from 'crypto';
import { Database } from '../database/database';

const sha256 = (token: string) => createHash('sha256').update(token).digest('hex');

/** Login tokens. Only a SHA-256 of each token is stored, never the token itself. */
@Injectable()
export class TokensRepository {
  constructor(private readonly db: Database) {}

  create(userId: number, token: string, expiresAt: string): void {
    this.db.run('INSERT INTO api_tokens (user_id, token_hash, expires_at) VALUES (?, ?, ?)', userId, sha256(token), expiresAt);
  }

  findUserId(token: string, now: string): number | null {
    const row = this.db.get<{ user_id: number }>('SELECT user_id FROM api_tokens WHERE token_hash = ? AND expires_at > ?', sha256(token), now);
    return row ? row.user_id : null;
  }

  delete(token: string): void {
    this.db.run('DELETE FROM api_tokens WHERE token_hash = ?', sha256(token));
  }
}
