import { conflict, notFound } from '@/lib/errors';

import { MAX_ANSWER_LENGTH } from '../domain/answer-normalization';
import {
  computeDeadline,
  hasExpired,
  passageIndicesFor,
  type AttemptMode,
} from '../domain/attempt-policy';
import type { PublicPassage } from '../domain/content-schema';
import { toPublicContent } from '../domain/public-content';
import { questionNumbersOf } from '../domain/question-catalog';
import { gradeAttempt, type AttemptResult, type CandidateResponse } from '../domain/results';

import type {
  AnswerRecord,
  AttemptRecord,
  AttemptWithTest,
  ReadingAttemptRepository,
  ReadingTestRepository,
  TestVersionRecord,
} from './ports';

export interface TestSummary {
  slug: string;
  title: string;
  description: string | null;
  questionCount: number;
  passages: Array<{ index: number; title: string; questionCount: number }>;
}

export interface StartAttemptInput {
  testSlug: string;
  mode: AttemptMode;
  passageIndex?: number | null;
}

export interface SessionPassage {
  /** Position of the passage in the full test (0-based). */
  index: number;
  passage: PublicPassage;
}

export interface AttemptSession {
  attempt: AttemptRecord;
  testTitle: string;
  passages: SessionPassage[];
  answers: AnswerRecord[];
}

export interface AttemptReview {
  attempt: AttemptRecord;
  testTitle: string;
  passages: Array<{ index: number; title: string }>;
  result: AttemptResult;
}

export interface ReadingServiceDeps {
  tests: ReadingTestRepository;
  attempts: ReadingAttemptRepository;
  now?: () => Date;
}

/** Use cases for the Academic Reading module. */
export class ReadingService {
  private readonly tests: ReadingTestRepository;
  private readonly attempts: ReadingAttemptRepository;
  private readonly now: () => Date;

  constructor({ tests, attempts, now }: ReadingServiceDeps) {
    this.tests = tests;
    this.attempts = attempts;
    this.now = now ?? (() => new Date());
  }

  async listTests(): Promise<TestSummary[]> {
    const versions = await this.tests.listPublished();
    return versions.map((version) => {
      const passages = version.content.passages.map((passage, index) => ({
        index,
        title: passage.title,
        questionCount: questionNumbersOf(passage).length,
      }));
      return {
        slug: version.slug,
        title: version.title,
        description: version.description,
        questionCount: passages.reduce((sum, p) => sum + p.questionCount, 0),
        passages,
      };
    });
  }

  async startAttempt(candidateId: string, input: StartAttemptInput): Promise<AttemptRecord> {
    const version = await this.tests.findPublishedBySlug(input.testSlug);
    if (!version) throw notFound('This test is not available');

    const passageIndex = input.mode === 'PASSAGE_PRACTICE' ? (input.passageIndex ?? null) : null;
    try {
      passageIndicesFor(input.mode, passageIndex, version.content.passages.length);
    } catch {
      throw notFound('This passage is not available');
    }

    const startedAt = this.now();
    return this.attempts.create({
      candidateId,
      testVersionId: version.versionId,
      mode: input.mode,
      passageIndex,
      startedAt,
      deadlineAt: computeDeadline(input.mode, startedAt),
    });
  }

  /** Everything the exam screen needs, without the answer key. Expired attempts are submitted. */
  async getAttemptSession(candidateId: string, attemptId: string): Promise<AttemptSession> {
    const { attempt, version } = await this.loadOwnedAttempt(candidateId, attemptId);
    const current = await this.submitIfExpired(attempt, version);
    const publicContent = toPublicContent(version.content);

    return {
      attempt: current,
      testTitle: version.title,
      passages: this.passageIndices(current, version).map((index) => ({
        index,
        passage: publicContent.passages[index]!,
      })),
      answers: await this.attempts.findAnswers(attemptId),
    };
  }

  async saveAnswers(
    candidateId: string,
    attemptId: string,
    answers: readonly AnswerRecord[],
  ): Promise<{ savedAt: Date }> {
    const { attempt, version } = await this.loadOwnedAttempt(candidateId, attemptId);
    const current = await this.submitIfExpired(attempt, version);
    if (current.status === 'SUBMITTED') throw conflict('This attempt has already been submitted');

    const allowed = new Set(
      this.passageIndices(current, version).flatMap((index) =>
        questionNumbersOf(version.content.passages[index]!),
      ),
    );
    const latestByQuestion = new Map<number, AnswerRecord>();
    for (const answer of answers) {
      if (!allowed.has(answer.questionNumber)) continue;
      latestByQuestion.set(answer.questionNumber, {
        questionNumber: answer.questionNumber,
        value: answer.value.slice(0, MAX_ANSWER_LENGTH),
        flagged: answer.flagged,
      });
    }

    const saved = await this.attempts.saveAnswers(attemptId, [...latestByQuestion.values()]);
    if (!saved) throw conflict('This attempt has already been submitted');
    return { savedAt: this.now() };
  }

  /** Submits an attempt. Calling it again returns the already-submitted attempt unchanged. */
  async submitAttempt(candidateId: string, attemptId: string): Promise<AttemptRecord> {
    const { attempt, version } = await this.loadOwnedAttempt(candidateId, attemptId);
    if (attempt.status === 'SUBMITTED') return attempt;
    return this.finalize(attempt, version);
  }

  async getAttemptReview(candidateId: string, attemptId: string): Promise<AttemptReview> {
    const { attempt, version } = await this.loadOwnedAttempt(candidateId, attemptId);
    const current = await this.submitIfExpired(attempt, version);
    if (current.status !== 'SUBMITTED') {
      throw conflict('Results are available once the attempt has been submitted');
    }
    const indices = this.passageIndices(current, version);
    return {
      attempt: current,
      testTitle: version.title,
      passages: indices.map((index) => ({
        index,
        title: version.content.passages[index]!.title,
      })),
      result: await this.grade(current, version),
    };
  }

  /** The candidate's attempts, newest first. Attempts whose time ran out are submitted first. */
  async listHistory(candidateId: string): Promise<AttemptWithTest[]> {
    const attempts = await this.attempts.listByCandidate(candidateId);
    const now = this.now();
    const expired = attempts.filter(
      (a) => a.status === 'IN_PROGRESS' && hasExpired(a.deadlineAt, now),
    );
    if (expired.length === 0) return attempts;

    await Promise.all(expired.map((a) => this.submitAttempt(candidateId, a.id)));
    return this.attempts.listByCandidate(candidateId);
  }

  private async loadOwnedAttempt(
    candidateId: string,
    attemptId: string,
  ): Promise<{ attempt: AttemptRecord; version: TestVersionRecord }> {
    const attempt = await this.attempts.findById(attemptId);
    // Attempts belonging to someone else are reported as missing, so ids cannot be probed.
    if (!attempt || attempt.candidateId !== candidateId) throw notFound('Attempt not found');
    const version = await this.tests.findVersionById(attempt.testVersionId);
    if (!version) throw notFound('The test for this attempt no longer exists');
    return { attempt, version };
  }

  private passageIndices(attempt: AttemptRecord, version: TestVersionRecord): number[] {
    return passageIndicesFor(attempt.mode, attempt.passageIndex, version.content.passages.length);
  }

  private async submitIfExpired(
    attempt: AttemptRecord,
    version: TestVersionRecord,
  ): Promise<AttemptRecord> {
    if (attempt.status === 'IN_PROGRESS' && hasExpired(attempt.deadlineAt, this.now())) {
      return this.finalize(attempt, version);
    }
    return attempt;
  }

  private async grade(attempt: AttemptRecord, version: TestVersionRecord): Promise<AttemptResult> {
    const answers = await this.attempts.findAnswers(attempt.id);
    const responses = new Map<number, CandidateResponse>(
      answers.map((a) => [a.questionNumber, { value: a.value, flagged: a.flagged }]),
    );
    return gradeAttempt(version.content, this.passageIndices(attempt, version), responses);
  }

  private async finalize(
    attempt: AttemptRecord,
    version: TestVersionRecord,
  ): Promise<AttemptRecord> {
    const result = await this.grade(attempt, version);
    await this.attempts.completeSubmission(attempt.id, {
      submittedAt: this.now(),
      rawScore: result.rawScore,
      maxScore: result.maxScore,
      bandScore: result.band,
      marks: result.questions.map((q) => ({ questionNumber: q.number, isCorrect: q.correct })),
    });
    // Re-read so that a concurrent submission (e.g. timer and button together) wins consistently.
    const stored = await this.attempts.findById(attempt.id);
    if (!stored) throw notFound('Attempt not found');
    return stored;
  }
}
