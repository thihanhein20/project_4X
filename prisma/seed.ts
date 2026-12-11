/**
 * Loads the original sample reading tests.
 *
 * Idempotent: a test whose content is unchanged is left alone. Changed content becomes a new
 * published version and earlier versions are archived, so past attempts keep their questions.
 */
import 'dotenv/config';

import { PrismaPg } from '@prisma/adapter-pg';

import { PrismaClient } from '../src/generated/prisma/client';
import { stableStringify } from '../src/lib/stable-json';
import { SAMPLE_READING_TESTS, type SeedReadingTest } from '../src/modules/reading/content';
import { readingTestContentSchema } from '../src/modules/reading/domain/content-schema';

async function syncReadingTest(db: PrismaClient, seed: SeedReadingTest): Promise<string> {
  const content = readingTestContentSchema.parse(seed.content);

  const test = await db.readingTest.upsert({
    where: { slug: seed.slug },
    create: { slug: seed.slug, title: seed.title, description: seed.description },
    update: { title: seed.title, description: seed.description },
  });

  const latest = await db.readingTestVersion.findFirst({
    where: { testId: test.id },
    orderBy: { version: 'desc' },
  });

  if (latest && stableStringify(latest.content) === stableStringify(content)) {
    return `${seed.slug}: unchanged (version ${latest.version})`;
  }

  const version = (latest?.version ?? 0) + 1;
  await db.$transaction([
    db.readingTestVersion.updateMany({
      where: { testId: test.id, status: 'PUBLISHED' },
      data: { status: 'ARCHIVED' },
    }),
    db.readingTestVersion.create({
      data: { testId: test.id, version, status: 'PUBLISHED', publishedAt: new Date(), content },
    }),
  ]);
  return `${seed.slug}: published version ${version}`;
}

async function main(): Promise<void> {
  const connectionString = process.env.DATABASE_URL;
  if (!connectionString) throw new Error('DATABASE_URL is required to seed the database');

  const db = new PrismaClient({ adapter: new PrismaPg({ connectionString }) });
  try {
    for (const seed of SAMPLE_READING_TESTS) {
      console.log(await syncReadingTest(db, seed));
    }
  } finally {
    await db.$disconnect();
  }
}

main().catch((error: unknown) => {
  console.error(error);
  process.exit(1);
});
