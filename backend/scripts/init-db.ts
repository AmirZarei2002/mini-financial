// Usage: npm run db:init   |   npm run db:fresh (delete and rebuild)
import { existsSync, unlinkSync } from 'fs';
import BetterSqlite3 from 'better-sqlite3';
import { DEFAULT_DB_PATH, Database } from '../src/database/database';

if (process.argv.includes('--fresh') && existsSync(DEFAULT_DB_PATH)) unlinkSync(DEFAULT_DB_PATH);

const db = new Database(new BetterSqlite3(DEFAULT_DB_PATH));
console.log(db.migrate() ? `Database created: ${DEFAULT_DB_PATH}` : `Database already exists: ${DEFAULT_DB_PATH} (use npm run db:fresh to rebuild)`);
db.close();
