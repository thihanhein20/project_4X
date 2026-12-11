import {
  computeDeadline,
  hasExpired,
  passageIndicesFor,
  SUBMISSION_GRACE_MS,
} from './attempt-policy';

const start = new Date('2026-01-01T10:00:00Z');

describe('computeDeadline', () => {
  it('gives full tests 60 minutes and passage practice 20 minutes', () => {
    expect(computeDeadline('FULL_TEST', start)).toEqual(new Date('2026-01-01T11:00:00Z'));
    expect(computeDeadline('PASSAGE_PRACTICE', start)).toEqual(new Date('2026-01-01T10:20:00Z'));
  });

  it('has no deadline for untimed practice', () => {
    expect(computeDeadline('UNTIMED', start)).toBeNull();
  });
});

describe('hasExpired', () => {
  const deadline = new Date('2026-01-01T11:00:00Z');

  it('allows a short grace period after the deadline', () => {
    expect(hasExpired(deadline, new Date(deadline.getTime() + SUBMISSION_GRACE_MS))).toBe(false);
    expect(hasExpired(deadline, new Date(deadline.getTime() + SUBMISSION_GRACE_MS + 1))).toBe(true);
  });

  it('never expires untimed attempts', () => {
    expect(hasExpired(null, new Date('2100-01-01'))).toBe(false);
  });
});

describe('passageIndicesFor', () => {
  it('includes every passage for full and untimed attempts', () => {
    expect(passageIndicesFor('FULL_TEST', null, 3)).toEqual([0, 1, 2]);
    expect(passageIndicesFor('UNTIMED', null, 3)).toEqual([0, 1, 2]);
  });

  it('includes only the chosen passage for passage practice', () => {
    expect(passageIndicesFor('PASSAGE_PRACTICE', 1, 3)).toEqual([1]);
  });

  it.each([null, -1, 3])('rejects passage index %s for passage practice', (index) => {
    expect(() => passageIndicesFor('PASSAGE_PRACTICE', index, 3)).toThrow(RangeError);
  });
});
