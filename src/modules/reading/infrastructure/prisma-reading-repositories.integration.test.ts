/**
 * Runs against a real PostgreSQL database when DATABASE_URL is set (as in CI).
 * The schema must be migrated first: `npm run db:deploy`.
 */
import { randomUUID } from 'node:crypto';

import { PrismaPg } from '@prisma/adapter-pg';

import { PrismaClient } from '@/generated/prisma/client';
import { PrismaCandidateRepository } from '@/modules/candidate/infrastructure/prisma-candidate-repository';

import { miniTest } from '../../../../test/fixtures';

import {
  PrismaReadingAttemptRepository,
  PrismaReadingTestRepository,
} from './prisma-reading-repositories';

const databaseUrl = process.env.DATABASE_URL;

describe.skipIf(!databaseUrl)('Prisma repositories (PostgreSQL)', () => {
  let db: PrismaClient;
  let tests: PrismaReadingTestRepository;
  let attempts: PrismaReadingAttemptRepository;
  let candidates: PrismaCandidateRepository;
  const slug = `integration-${randomUUID()}`;
  let versionId: string;
  let candidateId: string;

  beforeAll(async () => {
    db = new PrismaClient({ adapter: new PrismaPg({ connectionString: databaseUrl! }) });
    tests = new PrismaReadingTestRepository(db);
    attempts = new PrismaReadingAttemptRepository(db);
    candidates = new PrismaCandidateRepository(db);

    const test = await db.readingTest.create({ data: { slug, title: 'Integration Test' } });
    await db.readingTestVersion.create({
      data: { testId: test.id, version: 1, status: 'ARCHIVED', content: miniTest },
    });
    const published = await db.readingTestVersion.create({
      data: { testId: test.id, version: 2, status: 'PUBLISHED', content: miniTest },
    });
    versionId = published.id;
    candidateId = (await candidates.create(`hash-${randomUUID()}`)).id;
  });

  afterAll(async () => {
    await db.candidate.deleteMany({ where: { id: candidateId } });
    await db.readingTest.deleteMany({ where: { slug } });
    await db.$disconnect();
  });

  it('finds the latest published version and parses its content', async () => {
    const version = await tests.findPublishedBySlug(slug);
    expect(version).toMatchObject({ versionId, version: 2, title: 'Integration Test' });
    expect(version!.content.passages).toHaveLength(2);
    expect((await tests.listPublished()).filter((v) => v.slug === slug)).toHaveLength(1);
  });

  it('looks candidates up by code hash', async () => {
    const hash = `hash-${randomUUID()}`;
    const created = await candidates.create(hash);
    await expect(candidates.findByCodeHash(hash)).resolves.toEqual(created);
    await candidates.touch(created.id, new Date('2030-01-01T00:00:00Z'));
    await expect(candidates.findByCodeHash(hash)).resolves.toMatchObject({
      lastSeenAt: new Date('2030-01-01T00:00:00Z'),
    });
    await db.candidate.delete({ where: { id: created.id } });
  });

  it('saves answers, submits once, then refuses further changes', async () => {
    const startedAt = new Date();
    const attempt = await attempts.create({
      candidateId,
      testVersionId: versionId,
      mode: 'FULL_TEST',
      passageIndex: null,
      startedAt,
      deadlineAt: new Date(startedAt.getTime() + 3_600_000),
    });

    await expect(
      attempts.saveAnswers(attempt.id, [
        { questionNumber: 1, value: 'FALSE', flagged: false },
        { questionNumber: 2, value: 'NOT GIVEN', flagged: true },
      ]),
    ).resolves.toBe(true);
    await attempts.saveAnswers(attempt.id, [{ questionNumber: 1, value: 'TRUE', flagged: false }]);
    expect(await attempts.findAnswers(attempt.id)).toEqual([
      { questionNumber: 1, value: 'TRUE', flagged: false },
      { questionNumber: 2, value: 'NOT GIVEN', flagged: true },
    ]);

    const submission = {
      submittedAt: new Date(),
      rawScore: 1,
      maxScore: 8,
      bandScore: 3.5,
      marks: [
        { questionNumber: 1, isCorrect: true },
        { questionNumber: 2, isCorrect: false },
      ],
    };
    await expect(attempts.completeSubmission(attempt.id, submission)).resolves.toBe(true);
    await expect(attempts.completeSubmission(attempt.id, submission)).resolves.toBe(false);
    await expect(
      attempts.saveAnswers(attempt.id, [{ questionNumber: 3, value: 'A', flagged: false }]),
    ).resolves.toBe(false);

    expect(await attempts.findById(attempt.id)).toMatchObject({ status: 'SUBMITTED', rawScore: 1 });
    const marks = await db.readingAttemptAnswer.findMany({
      where: { attemptId: attempt.id },
      orderBy: { questionNumber: 'asc' },
      select: { questionNumber: true, isCorrect: true },
    });
    expect(marks).toEqual([
      { questionNumber: 1, isCorrect: true },
      { questionNumber: 2, isCorrect: false },
    ]);

    const history = await attempts.listByCandidate(candidateId);
    expect(history[0]).toMatchObject({ id: attempt.id, testTitle: 'Integration Test' });
  });
});
