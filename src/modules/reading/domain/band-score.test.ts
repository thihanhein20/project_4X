import { estimateBand, formatBand } from './band-score';

describe('estimateBand', () => {
  it.each([
    [40, 9],
    [39, 9],
    [38, 8.5],
    [35, 8],
    [33, 7.5],
    [30, 7],
    [29, 6.5],
    [23, 6],
    [19, 5.5],
    [15, 5],
    [13, 4.5],
    [10, 4],
    [0, 0],
  ])('maps %i/40 to band %d', (raw, band) => {
    expect(estimateBand(raw, 40)).toBe(band);
  });

  it('scales partial tests to a 40-question equivalent', () => {
    expect(estimateBand(13, 13)).toBe(9);
    expect(estimateBand(10, 13)).toBe(7); // ≈ 30.8 → 31
  });

  it('rejects impossible scores', () => {
    expect(() => estimateBand(41, 40)).toThrow(RangeError);
    expect(() => estimateBand(-1, 40)).toThrow(RangeError);
    expect(() => estimateBand(1, 0)).toThrow(RangeError);
    expect(() => estimateBand(1.5, 40)).toThrow(RangeError);
  });
});

describe('formatBand', () => {
  it('always shows one decimal place', () => {
    expect(formatBand(7)).toBe('7.0');
    expect(formatBand(6.5)).toBe('6.5');
  });
});
