import { randomUUID } from 'node:crypto';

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
import type { SeedReadingTest } from '../content';

/** Non-persistent test repository for unit tests and database-free local development. */
export class InMemoryReadingTestRepository implements ReadingTestRepository {
  private readonly versions: TestVersionRecord[];

  constructor(tests: readonly SeedReadingTest[]) {
    this.versions = tests.map((test) => ({
      testId: `test-${test.slug}`,
      slug: test.slug,
      title: test.title,
      description: test.description,
      versionId: `version-${test.slug}-1`,
      version: 1,
      content: test.content,
    }));
  }

  async listPublished(): Promise<TestVersionRecord[]> {
    return [...this.versions];
  }

  async findPublishedBySlug(slug: string): Promise<TestVersionRecord | null> {
    return this.versions.find((v) => v.slug === slug) ?? null;
  }

  async findVersionById(versionId: string): Promise<TestVersionRecord | null> {
    return this.versions.find((v) => v.versionId === versionId) ?? null;
  }
}

export class InMemoryReadingAttemptRepository implements ReadingAttemptRepository {
  private readonly attempts = new Map<string, AttemptRecord>();
  private readonly answers = new Map<string, Map<number, AnswerRecord>>();

  constructor(private readonly tests: ReadingTestRepository) {}

  async create(attempt: NewAttempt): Promise<AttemptRecord> {
    const record: AttemptRecord = {
      ...attempt,
      id: randomUUID(),
      status: 'IN_PROGRESS',
      submittedAt: null,
      rawScore: null,
      maxScore: null,
      bandScore: null,
    };
    this.attempts.set(record.id, record);
    this.answers.set(record.id, new Map());
    return { ...record };
  }

  async findById(id: string): Promise<AttemptRecord | null> {
    const record = this.attempts.get(id);
    return record ? { ...record } : null;
  }

  async listByCandidate(candidateId: string): Promise<AttemptWithTest[]> {
    const owned = [...this.attempts.values()]
      .filter((a) => a.candidateId === candidateId)
      .sort((a, b) => b.startedAt.getTime() - a.startedAt.getTime());
    return Promise.all(
      owned.map(async (attempt) => {
        const version = await this.tests.findVersionById(attempt.testVersionId);
        return { ...attempt, testTitle: version?.title ?? 'Unknown test' };
      }),
    );
  }

  async findAnswers(attemptId: string): Promise<AnswerRecord[]> {
    const answers = this.answers.get(attemptId) ?? new Map<number, AnswerRecord>();
    return [...answers.values()]
      .map((a) => ({ ...a }))
      .sort((a, b) => a.questionNumber - b.questionNumber);
  }

  async saveAnswers(attemptId: string, answers: readonly AnswerRecord[]): Promise<boolean> {
    const attempt = this.attempts.get(attemptId);
    const stored = this.answers.get(attemptId);
    if (!attempt || !stored || attempt.status !== 'IN_PROGRESS') return false;
    for (const answer of answers) stored.set(answer.questionNumber, { ...answer });
    return true;
  }

  async completeSubmission(attemptId: string, submission: Submission): Promise<boolean> {
    const attempt = this.attempts.get(attemptId);
    if (!attempt || attempt.status !== 'IN_PROGRESS') return false;
    const { marks: _marks, ...scores } = submission;
    this.attempts.set(attemptId, { ...attempt, ...scores, status: 'SUBMITTED' });
    return true;
  }
}
