import type { HeavenAppDataClient } from '@/server/heaven-app-data';

import type { AttemptRecord } from '../application/ports';
import type {
  AnswerRecord,
  AttemptWithTest,
  NewAttempt,
  ReadingAttemptRepository,
  ReadingTestRepository,
  Submission,
} from '../application/ports';

const ATTEMPTS = 'reading_attempts';
const ANSWER_SHEETS = 'reading_answers';

interface StoredAnswerSheet {
  answers: AnswerRecord[];
  marks?: Submission['marks'];
}

export class HeavenReadingAttemptRepository implements ReadingAttemptRepository {
  constructor(
    private readonly heaven: HeavenAppDataClient,
    private readonly tests: ReadingTestRepository,
  ) {}

  async create(input: NewAttempt): Promise<AttemptRecord> {
    const attempt: AttemptRecord = {
      ...input,
      id: crypto.randomUUID(),
      status: 'IN_PROGRESS',
      submittedAt: null,
      rawScore: null,
      maxScore: null,
      bandScore: null,
    };
    await this.heaven.put(ATTEMPTS, attempt.id, attempt);
    return attempt;
  }

  async findById(id: string): Promise<AttemptRecord | null> {
    const attempt = await this.heaven.get<AttemptRecord>(ATTEMPTS, id);
    return attempt ? fromStoredAttempt(attempt) : null;
  }

  async listByCandidate(candidateId: string): Promise<AttemptWithTest[]> {
    const attempts = (await this.heaven.list<AttemptRecord>(ATTEMPTS))
      .map(({ data }) => fromStoredAttempt(data!))
      .filter((attempt) => attempt.candidateId === candidateId)
      .sort((a, b) => b.startedAt.getTime() - a.startedAt.getTime());

    return Promise.all(
      attempts.map(async (attempt) => {
        const version = await this.tests.findVersionById(attempt.testVersionId);
        return { ...attempt, testTitle: version?.title ?? 'Unknown test' };
      }),
    );
  }

  async findAnswers(attemptId: string): Promise<AnswerRecord[]> {
    const sheet = await this.heaven.get<StoredAnswerSheet>(ANSWER_SHEETS, attemptId);
    return (sheet?.answers ?? []).map((answer) => ({ ...answer }));
  }

  async saveAnswers(attemptId: string, answers: readonly AnswerRecord[]): Promise<boolean> {
    const attempt = await this.findById(attemptId);
    if (!attempt || attempt.status !== 'IN_PROGRESS') return false;

    const current = await this.heaven.get<StoredAnswerSheet>(ANSWER_SHEETS, attemptId);
    const merged = new Map(
      (current?.answers ?? []).map((answer) => [answer.questionNumber, answer]),
    );
    for (const answer of answers) merged.set(answer.questionNumber, { ...answer });
    await this.heaven.put(ANSWER_SHEETS, attemptId, {
      answers: [...merged.values()].sort((a, b) => a.questionNumber - b.questionNumber),
      ...(current?.marks ? { marks: current.marks } : {}),
    });

    // The API has no conditional writes or transactions. Re-checking narrows the window in which
    // a save that raced with submission can be accepted; per the API docs, concurrent writes are
    // last-write-wins.
    const latest = await this.findById(attemptId);
    return latest?.status === 'IN_PROGRESS';
  }

  async completeSubmission(attemptId: string, submission: Submission): Promise<boolean> {
    const attempt = await this.findById(attemptId);
    if (!attempt || attempt.status !== 'IN_PROGRESS') return false;

    const { marks, ...scores } = submission;
    await this.heaven.put(ATTEMPTS, attemptId, {
      ...attempt,
      ...scores,
      status: 'SUBMITTED',
    });
    const sheet = await this.heaven.get<StoredAnswerSheet>(ANSWER_SHEETS, attemptId);
    await this.heaven.put(ANSWER_SHEETS, attemptId, { answers: sheet?.answers ?? [], marks });
    return true;
  }
}

function fromStoredAttempt(attempt: AttemptRecord): AttemptRecord {
  return {
    ...attempt,
    startedAt: new Date(attempt.startedAt),
    deadlineAt: attempt.deadlineAt ? new Date(attempt.deadlineAt) : null,
    submittedAt: attempt.submittedAt ? new Date(attempt.submittedAt) : null,
  };
}
