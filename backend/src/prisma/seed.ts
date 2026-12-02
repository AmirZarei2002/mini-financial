import { readFileSync } from 'fs';
import { join } from 'path';
import { PrismaClient } from '@prisma/client';

/** The sample data lives once, at the end of database/schema.sql (two users: Ali and Sara). */
const SCHEMA_FILE = join(__dirname, '..', '..', '..', 'database', 'schema.sql');

export async function seedDatabase(prisma: PrismaClient): Promise<void> {
  if ((await prisma.user.count()) > 0) {
    console.log('Database already has data, skipping seed.');
    return;
  }
  const sql = readFileSync(SCHEMA_FILE, 'utf8');
  const inserts = sql
    .slice(sql.indexOf('INSERT INTO'))
    .split(/;\s*\n/)
    .map((statement) => statement.trim())
    .filter(Boolean);

  await prisma.$transaction(
    inserts.map((statement) => prisma.$executeRawUnsafe(statement)),
  );
  console.log(`Seeded sample data (${inserts.length} insert statements).`);
}

if (require.main === module) {
  const prisma = new PrismaClient();
  seedDatabase(prisma)
    .catch((error) => {
      console.error(error);
      process.exitCode = 1;
    })
    .finally(() => void prisma.$disconnect());
}
