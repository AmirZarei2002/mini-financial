import BetterSqlite3 from 'better-sqlite3';
import { readFileSync } from 'fs';
import { join } from 'path';

export const SCHEMA_PATH = process.env.SCHEMA_PATH ?? join(__dirname, '..', '..', '..', 'database', 'schema.sql');
export const DEFAULT_DB_PATH = process.env.DB_PATH ?? join(process.cwd(), 'storage', 'mini_financial.db');

type Param = string | number | null;

/**
 * Thin wrapper around the SQLite connection. Only repositories use it
 * (GRASP Protected Variations: switching database touches this file and the repositories only).
 */
export class Database {
  constructor(private readonly connection: BetterSqlite3.Database) {}

  static open(path: string = DEFAULT_DB_PATH): Database {
    const connection = new BetterSqlite3(path);
    connection.pragma('foreign_keys = ON');
    const db = new Database(connection);
    db.migrate();
    return db;
  }

  /** Runs schema.sql once, when the database is still empty. */
  migrate(schemaPath: string = SCHEMA_PATH): boolean {
    const exists = this.get("SELECT 1 AS x FROM sqlite_master WHERE type = 'table' AND name = 'users'");
    if (exists) return false;
    this.connection.exec(readFileSync(schemaPath, 'utf8'));
    return true;
  }

  get<T = Record<string, any>>(sql: string, ...params: Param[]): T | undefined {
    return this.connection.prepare(sql).get(...params) as T | undefined;
  }

  all<T = Record<string, any>>(sql: string, ...params: Param[]): T[] {
    return this.connection.prepare(sql).all(...params) as T[];
  }

  /** Named parameters: `WHERE id = @id` with `{ id: 1 }`. */
  allNamed<T = Record<string, any>>(sql: string, params: Record<string, Param>): T[] {
    return this.connection.prepare(sql).all(params) as T[];
  }

  /** Returns the new row id for INSERTs. */
  run(sql: string, ...params: Param[]): number {
    return Number(this.connection.prepare(sql).run(...params).lastInsertRowid);
  }

  /** Runs several writes as one atomic database transaction. */
  transaction<T>(work: () => T): T {
    return this.connection.transaction(work)();
  }

  close(): void {
    this.connection.close();
  }
}
