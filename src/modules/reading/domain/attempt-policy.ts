export const ATTEMPT_MODES = ['FULL_TEST', 'PASSAGE_PRACTICE', 'UNTIMED'] as const;
export type AttemptMode = (typeof ATTEMPT_MODES)[number];

export const ATTEMPT_STATUSES = ['IN_PROGRESS', 'SUBMITTED'] as const;
export type AttemptStatus = (typeof ATTEMPT_STATUSES)[number];

const MINUTE_MS = 60_000;

export const MODE_DURATION_MS: Readonly<Record<AttemptMode, number | null>> = {
  FULL_TEST: 60 * MINUTE_MS,
  PASSAGE_PRACTICE: 20 * MINUTE_MS,
  UNTIMED: null,
};

/**
 * Answers saved shortly after the deadline are still accepted, to absorb network latency
 * when the browser auto-submits as the timer reaches zero.
 */
export const SUBMISSION_GRACE_MS = 30_000;

export const MODE_LABELS: Readonly<Record<AttemptMode, string>> = {
  FULL_TEST: 'Full test',
  PASSAGE_PRACTICE: 'Passage practice',
  UNTIMED: 'Untimed practice',
};

export function computeDeadline(mode: AttemptMode, startedAt: Date): Date | null {
  const duration = MODE_DURATION_MS[mode];
  return duration === null ? null : new Date(startedAt.getTime() + duration);
}

/** True once the deadline and its grace period have both passed. */
export function hasExpired(deadlineAt: Date | null, now: Date): boolean {
  return deadlineAt !== null && now.getTime() > deadlineAt.getTime() + SUBMISSION_GRACE_MS;
}

/**
 * The passages included in an attempt. Passage practice covers one passage;
 * the other modes cover the whole test.
 */
export function passageIndicesFor(
  mode: AttemptMode,
  passageIndex: number | null,
  passageCount: number,
): number[] {
  if (mode === 'PASSAGE_PRACTICE') {
    if (passageIndex === null || passageIndex < 0 || passageIndex >= passageCount) {
      throw new RangeError(
        `Passage practice needs a passage index between 0 and ${passageCount - 1}`,
      );
    }
    return [passageIndex];
  }
  return Array.from({ length: passageCount }, (_, index) => index);
}
