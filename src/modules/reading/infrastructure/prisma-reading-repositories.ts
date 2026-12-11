import type { PrismaClient } from '@/generated/prisma/client';

import type {
  AnswerRecord,
  AttemptRecord,
  AttemptWithTest,
  NewAttempt,
  ReadingAttemptRepository,
  ReadingTestRepository,
  Submission,
  TestVersionRecord,
} from '../application/ports';
import { readingTestContentSchema } from '../domain/content-schema';

const versionInclude = {
  test: { select: { slug: true, title: true, description: true } },
} as const;

interface VersionRow {
  id: string;
  testId: string;
  version: number;
  content: unknown;
  test: { slug: string; title: string; description: string | null };
}

export class PrismaReadingTestRepository implements ReadingTestRepository {
  /** Versions are immutable once created, so parsed content can be cached by id. */
  private readonly contentCache = new Map<string, TestVersionRecord['content']>();

  constructor(private readonly db: PrismaClient) {}

  async listPublished(): Promise<TestVersionRecord[]> {
    const rows = await this.db.readingTestVersion.findMany({
      where: { status: 'PUBLISHED' },
      include: versionInclude,
      orderBy: [{ testId: 'asc' }, { version: 'desc' }],
      distinct: ['testId'],
    });
    return rows.map((row) => this.toRecord(row)).sort((a, b) => a.title.localeCompare(b.title));
  }

  async findPublishedBySlug(slug: string): Promise<TestVersionRecord | null> {
    const row = await this.db.readingTestVersion.findFirst({
      where: { status: 'PUBLISHED', test: { slug } },
      include: versionInclude,
      orderBy: { version: 'desc' },
    });
    return row ? this.toRecord(row) : null;
  }

  async findVersionById(versionId: string): Promise<TestVersionRecord | null> {
    const row = await this.db.readingTestVersion.findUnique({
      where: { id: versionId },
      include: versionInclude,
    });
    return row ? this.toRecord(row) : null;
  }

  private toRecord(row: VersionRow): TestVersionRecord {
    let content = this.contentCache.get(row.id);
    if (!content) {
      content = readingTestContentSchema.parse(row.content);
      this.contentCache.set(row.id, content);
    }
    return {
      testId: row.testId,
      slug: row.test.slug,
      title: row.test.title,
      description: row.test.description,
      versionId: row.id,
      version: row.version,
      content,
    };
  }
}

const attemptSelect = {
  id: true,
  candidateId: true,
  testVersionId: true,
  mode: true,
  passageIndex: true,
  status: true,
  startedAt: true,
  deadlineAt: true,
  submittedAt: true,
  rawScore: true,
  maxScore: true,
  bandScore: true,
} as const;

export class PrismaReadingAttemptRepository implements ReadingAttemptRepository {
  constructor(private readonly db: PrismaClient) {}

  create(attempt: NewAttempt): Promise<AttemptRecord> {
    return this.db.readingAttempt.create({ data: attempt, select: attemptSelect });
  }

  findById(id: string): Promise<AttemptRecord | null> {
    return this.db.readingAttempt.findUnique({ where: { id }, select: attemptSelect });
  }

  async listByCandidate(candidateId: string): Promise<AttemptWithTest[]> {
    const rows = await this.db.readingAttempt.findMany({
      where: { candidateId },
      orderBy: { startedAt: 'desc' },
      select: { ...attemptSelect, testVersion: { select: { test: { select: { title: true } } } } },
    });
    return rows.map(({ testVersion, ...attempt }) => ({
      ...attempt,
      testTitle: testVersion.test.title,
    }));
  }

  findAnswers(attemptId: string): Promise<AnswerRecord[]> {
    return this.db.readingAttemptAnswer.findMany({
      where: { attemptId },
      select: { questionNumber: true, value: true, flagged: true },
      orderBy: { questionNumber: 'asc' },
    });
  }

  saveAnswers(attemptId: string, answers: readonly AnswerRecord[]): Promise<boolean> {
    return this.db.$transaction(async (tx) => {
      // Lock the attempt row so a concurrent submission cannot interleave with this save.
      const open = await tx.$queryRaw<Array<{ id: string }>>`
        SELECT id FROM reading_attempts
        WHERE id = ${attemptId} AND status = 'IN_PROGRESS'
        FOR UPDATE`;
      if (open.length === 0) return false;

      for (const { questionNumber, value, flagged } of answers) {
        await tx.readingAttemptAnswer.upsert({
          where: { attemptId_questionNumber: { attemptId, questionNumber } },
          create: { attemptId, questionNumber, value, flagged },
          update: { value, flagged },
        });
      }
      return true;
    });
  }

  completeSubmission(attemptId: string, submission: Submission): Promise<boolean> {
    const { marks, ...scores } = submission;
    const numbersWhere = (isCorrect: boolean) =>
      marks.filter((m) => m.isCorrect === isCorrect).map((m) => m.questionNumber);

    return this.db.$transaction(async (tx) => {
      const { count } = await tx.readingAttempt.updateMany({
        where: { id: attemptId, status: 'IN_PROGRESS' },
        data: { ...scores, status: 'SUBMITTED' },
      });
      if (count === 0) return false;

      for (const isCorrect of [true, false]) {
        await tx.readingAttemptAnswer.updateMany({
          where: { attemptId, questionNumber: { in: numbersWhere(isCorrect) } },
          data: { isCorrect },
        });
      }
      return true;
    });
  }
}
