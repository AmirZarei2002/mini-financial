import { execSync } from 'child_process';
import { mkdirSync, rmSync } from 'fs';
import { tmpdir } from 'os';
import { join } from 'path';
import { PrismaClient } from '@prisma/client';
import { seedDatabase } from '../src/prisma/seed';

export const TEST_DB_DIR = join(tmpdir(), 'mini-financial-e2e');
export const TEMPLATE_DB = join(TEST_DB_DIR, 'template.db');

/** Builds one migrated + seeded SQLite file; every test then works on its own copy. */
export default async function globalSetup(): Promise<void> {
  rmSync(TEST_DB_DIR, { recursive: true, force: true });
  mkdirSync(TEST_DB_DIR, { recursive: true });

  const url = `file:${TEMPLATE_DB}`;
  execSync('npx prisma migrate deploy', {
    cwd: join(__dirname, '..'),
    env: { ...process.env, DATABASE_URL: url },
    stdio: 'ignore',
  });
  const prisma = new PrismaClient({ datasourceUrl: url });
  const log = console.log;
  console.log = () => undefined;
  await seedDatabase(prisma);
  console.log = log;
  await prisma.$disconnect();
}
