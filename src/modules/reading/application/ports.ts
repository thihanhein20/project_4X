import type { AttemptMode, AttemptStatus } from '../domain/attempt-policy';
import type { ReadingTestContent } from '../domain/content-schema';

export interface TestVersionRecord {
  testId: string;
  slug: string;
  title: string;
  description: string | null;
  versionId: string;
  version: number;
  content: ReadingTestContent;
}

export interface AttemptRecord {
  id: string;
  candidateId: string;
  testVersionId: string;
  mode: AttemptMode;
  passageIndex: number | null;
  status: AttemptStatus;
  startedAt: Date;
  deadlineAt: Date | null;
  submittedAt: Date | null;
  rawScore: number | null;
  maxScore: number | null;
  bandScore: number | null;
}

export interface AttemptWithTest extends AttemptRecord {
  testTitle: string;
}

export interface AnswerRecord {
  questionNumber: number;
  value: string;
  flagged: boolean;
}

export interface NewAttempt {
  candidateId: string;
  testVersionId: string;
  mode: AttemptMode;
  passageIndex: number | null;
  startedAt: Date;
  deadlineAt: Date | null;
}

export interface Submission {
  submittedAt: Date;
  rawScore: number;
  maxScore: number;
  bandScore: number;
  marks: ReadonlyArray<{ questionNumber: number; isCorrect: boolean }>;
}

export interface ReadingTestRepository {
  /** The latest published version of every test. */
  listPublished(): Promise<TestVersionRecord[]>;
  /** The latest published version of a test. */
  findPublishedBySlug(slug: string): Promise<TestVersionRecord | null>;
  /** Any version, including archived ones referenced by past attempts. */
  findVersionById(versionId: string): Promise<TestVersionRecord | null>;
}

export interface ReadingAttemptRepository {
  create(attempt: NewAttempt): Promise<AttemptRecord>;
  findById(id: string): Promise<AttemptRecord | null>;
  /** Newest first. */
  listByCandidate(candidateId: string): Promise<AttemptWithTest[]>;
  findAnswers(attemptId: string): Promise<AnswerRecord[]>;
  /** Inserts or updates answers, but only while the attempt is in progress. Returns false otherwise. */
  saveAnswers(attemptId: string, answers: readonly AnswerRecord[]): Promise<boolean>;
  /**
   * Marks the attempt as submitted, only if it is still in progress.
   * Returns false when it had already been submitted, which keeps submission idempotent.
   */
  completeSubmission(attemptId: string, submission: Submission): Promise<boolean>;
}
