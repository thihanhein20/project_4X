import { miniTest } from '../../../../test/fixtures';
import type { SeedReadingTest } from '../content';
import { SUBMISSION_GRACE_MS } from '../domain/attempt-policy';
import {
  InMemoryReadingAttemptRepository,
  InMemoryReadingTestRepository,
} from '../infrastructure/in-memory-reading-repositories';

import { ReadingService } from './reading-service';

const TEST: SeedReadingTest = {
  slug: 'mini',
  title: 'Mini Test',
  description: 'Fixture',
  content: miniTest,
};
const ALICE = 'candidate-alice';
const BOB = 'candidate-bob';
const MINUTE = 60_000;

function setup() {
  let now = new Date('2026-03-01T09:00:00Z');
  const tests = new InMemoryReadingTestRepository([TEST]);
  const attempts = new InMemoryReadingAttemptRepository(tests);
  const service = new ReadingService({ tests, attempts, now: () => now });
  const advance = (ms: number) => {
    now = new Date(now.getTime() + ms);
  };
  return { service, attempts, advance };
}

const answer = (questionNumber: number, value: string, flagged = false) => ({
  questionNumber,
  value,
  flagged,
});

describe('ReadingService', () => {
  describe('listTests', () => {
    it('summarises published tests and their passages', async () => {
      const { service } = setup();
      await expect(service.listTests()).resolves.toEqual([
        {
          slug: 'mini',
          title: 'Mini Test',
          description: 'Fixture',
          questionCount: 8,
          passages: [
            { index: 0, title: 'Passage One', questionCount: 4 },
            { index: 1, title: 'Passage Two', questionCount: 4 },
          ],
        },
      ]);
    });
  });

  describe('startAttempt', () => {
    it('starts a timed full test with a server-side deadline', async () => {
      const { service } = setup();
      const attempt = await service.startAttempt(ALICE, { testSlug: 'mini', mode: 'FULL_TEST' });
      expect(attempt).toMatchObject({ status: 'IN_PROGRESS', passageIndex: null });
      expect(attempt.deadlineAt!.getTime() - attempt.startedAt.getTime()).toBe(60 * MINUTE);
    });

    it('starts untimed practice without a deadline', async () => {
      const { service } = setup();
      const attempt = await service.startAttempt(ALICE, { testSlug: 'mini', mode: 'UNTIMED' });
      expect(attempt.deadlineAt).toBeNull();
    });

    it('ignores a passage index outside passage practice', async () => {
      const { service } = setup();
      const attempt = await service.startAttempt(ALICE, {
        testSlug: 'mini',
        mode: 'FULL_TEST',
        passageIndex: 1,
      });
      expect(attempt.passageIndex).toBeNull();
    });

    it('rejects unknown tests and passages', async () => {
      const { service } = setup();
      await expect(
        service.startAttempt(ALICE, { testSlug: 'missing', mode: 'FULL_TEST' }),
      ).rejects.toMatchObject({ code: 'NOT_FOUND' });
      await expect(
        service.startAttempt(ALICE, {
          testSlug: 'mini',
          mode: 'PASSAGE_PRACTICE',
          passageIndex: 5,
        }),
      ).rejects.toMatchObject({ code: 'NOT_FOUND' });
    });
  });

  describe('getAttemptSession', () => {
    it('returns the passages without the answer key', async () => {
      const { service } = setup();
      const { id } = await service.startAttempt(ALICE, { testSlug: 'mini', mode: 'FULL_TEST' });
      const session = await service.getAttemptSession(ALICE, id);

      expect(session.testTitle).toBe('Mini Test');
      expect(session.passages.map((p) => p.index)).toEqual([0, 1]);
      expect(JSON.stringify(session.passages)).not.toContain('explanation');
    });

    it('limits passage practice to the chosen passage', async () => {
      const { service } = setup();
      const { id } = await service.startAttempt(ALICE, {
        testSlug: 'mini',
        mode: 'PASSAGE_PRACTICE',
        passageIndex: 1,
      });
      const session = await service.getAttemptSession(ALICE, id);
      expect(session.passages.map((p) => p.index)).toEqual([1]);
    });

    it("hides other candidates' attempts", async () => {
      const { service } = setup();
      const { id } = await service.startAttempt(ALICE, { testSlug: 'mini', mode: 'FULL_TEST' });
      await expect(service.getAttemptSession(BOB, id)).rejects.toMatchObject({ code: 'NOT_FOUND' });
      await expect(service.getAttemptSession(ALICE, 'nope')).rejects.toMatchObject({
        code: 'NOT_FOUND',
      });
    });

    it('submits an attempt whose time has run out', async () => {
      const { service, advance } = setup();
      const { id } = await service.startAttempt(ALICE, { testSlug: 'mini', mode: 'FULL_TEST' });
      await service.saveAnswers(ALICE, id, [answer(1, 'TRUE')]);
      advance(60 * MINUTE + SUBMISSION_GRACE_MS + 1);

      const session = await service.getAttemptSession(ALICE, id);

      expect(session.attempt).toMatchObject({ status: 'SUBMITTED', rawScore: 1, maxScore: 8 });
    });
  });

  describe('saveAnswers', () => {
    it('stores the latest value per question and ignores questions outside the attempt', async () => {
      const { service } = setup();
      const { id } = await service.startAttempt(ALICE, {
        testSlug: 'mini',
        mode: 'PASSAGE_PRACTICE',
        passageIndex: 0,
      });

      await service.saveAnswers(ALICE, id, [
        answer(1, 'FALSE'),
        answer(1, 'TRUE', true),
        answer(5, 'ice core'),
        answer(99, 'x'),
      ]);

      const { answers } = await service.getAttemptSession(ALICE, id);
      expect(answers).toEqual([answer(1, 'TRUE', true)]);
    });

    it('accepts saves during the grace period but not after it', async () => {
      const { service, advance } = setup();
      const { id } = await service.startAttempt(ALICE, { testSlug: 'mini', mode: 'FULL_TEST' });

      advance(60 * MINUTE + SUBMISSION_GRACE_MS);
      await expect(service.saveAnswers(ALICE, id, [answer(1, 'TRUE')])).resolves.toBeDefined();

      advance(1);
      await expect(service.saveAnswers(ALICE, id, [answer(2, 'TRUE')])).rejects.toMatchObject({
        code: 'CONFLICT',
      });
    });

    it('rejects saves after submission', async () => {
      const { service } = setup();
      const { id } = await service.startAttempt(ALICE, { testSlug: 'mini', mode: 'UNTIMED' });
      await service.submitAttempt(ALICE, id);
      await expect(service.saveAnswers(ALICE, id, [answer(1, 'TRUE')])).rejects.toMatchObject({
        code: 'CONFLICT',
      });
    });
  });

  describe('submitAttempt', () => {
    it('marks the attempt and is idempotent', async () => {
      const { service, advance } = setup();
      const { id } = await service.startAttempt(ALICE, { testSlug: 'mini', mode: 'FULL_TEST' });
      await service.saveAnswers(ALICE, id, [answer(1, 'TRUE'), answer(3, 'B'), answer(8, 'YES')]);

      const first = await service.submitAttempt(ALICE, id);
      advance(5 * MINUTE);
      const second = await service.submitAttempt(ALICE, id);

      expect(first).toMatchObject({ status: 'SUBMITTED', rawScore: 2, maxScore: 8, bandScore: 4 });
      expect(second).toEqual(first);
    });
  });

  describe('getAttemptReview', () => {
    it('is only available after submission', async () => {
      const { service } = setup();
      const { id } = await service.startAttempt(ALICE, { testSlug: 'mini', mode: 'FULL_TEST' });
      await expect(service.getAttemptReview(ALICE, id)).rejects.toMatchObject({ code: 'CONFLICT' });

      await service.submitAttempt(ALICE, id);
      const review = await service.getAttemptReview(ALICE, id);
      expect(review.result.questions).toHaveLength(8);
      expect(review.passages).toEqual([
        { index: 0, title: 'Passage One' },
        { index: 1, title: 'Passage Two' },
      ]);
    });
  });

  describe('listHistory', () => {
    it('lists only the candidate’s attempts, newest first, submitting expired ones', async () => {
      const { service, advance } = setup();
      const timed = await service.startAttempt(ALICE, {
        testSlug: 'mini',
        mode: 'PASSAGE_PRACTICE',
        passageIndex: 0,
      });
      advance(MINUTE);
      const untimed = await service.startAttempt(ALICE, { testSlug: 'mini', mode: 'UNTIMED' });
      await service.startAttempt(BOB, { testSlug: 'mini', mode: 'UNTIMED' });
      advance(2 * 60 * MINUTE);

      const history = await service.listHistory(ALICE);

      expect(history.map((a) => a.id)).toEqual([untimed.id, timed.id]);
      expect(history.map((a) => a.status)).toEqual(['IN_PROGRESS', 'SUBMITTED']);
      expect(history[0]!.testTitle).toBe('Mini Test');
    });
  });
});
