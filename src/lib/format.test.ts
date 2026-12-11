import { formatDateTime, formatDuration, formatElapsed } from './format';

describe('formatDuration', () => {
  it.each([
    [0, '00:00'],
    [-5_000, '00:00'],
    [59_999, '00:59'],
    [20 * 60_000, '20:00'],
    [60 * 60_000, '1:00:00'],
    [61 * 60_000 + 5_000, '1:01:05'],
  ])('formats %i ms as %s', (ms, expected) => {
    expect(formatDuration(ms)).toBe(expected);
  });
});

describe('formatElapsed', () => {
  it('shows minutes and seconds', () => {
    expect(formatElapsed(42 * 60_000 + 5_000)).toBe('42 min 5 s');
    expect(formatElapsed(4_000)).toBe('4 s');
  });
});

describe('formatDateTime', () => {
  it('formats in UTC', () => {
    expect(formatDateTime(new Date('2026-03-01T09:05:00Z'))).toBe('1 Mar 2026, 09:05 UTC');
  });
});
