/**
 * Estimated Academic Reading band scores.
 *
 * Official conversions vary slightly between test versions; this table reflects commonly
 * published Academic Reading ranges and is presented to candidates as an estimate only.
 */
const ACADEMIC_READING_BANDS: ReadonlyArray<{ minimumScore: number; band: number }> = [
  { minimumScore: 39, band: 9 },
  { minimumScore: 37, band: 8.5 },
  { minimumScore: 35, band: 8 },
  { minimumScore: 33, band: 7.5 },
  { minimumScore: 30, band: 7 },
  { minimumScore: 27, band: 6.5 },
  { minimumScore: 23, band: 6 },
  { minimumScore: 19, band: 5.5 },
  { minimumScore: 15, band: 5 },
  { minimumScore: 13, band: 4.5 },
  { minimumScore: 10, band: 4 },
  { minimumScore: 8, band: 3.5 },
  { minimumScore: 6, band: 3 },
  { minimumScore: 4, band: 2.5 },
  { minimumScore: 3, band: 2 },
  { minimumScore: 2, band: 1.5 },
  { minimumScore: 1, band: 1 },
  { minimumScore: 0, band: 0 },
];

export const FULL_TEST_QUESTION_COUNT = 40;

/**
 * Estimates a band from a raw score. Partial attempts (e.g. one passage) are scaled to the
 * 40-question equivalent first, which makes them a rougher estimate.
 */
export function estimateBand(rawScore: number, maxScore: number): number {
  if (!Number.isInteger(rawScore) || !Number.isInteger(maxScore) || maxScore <= 0) {
    throw new RangeError('Scores must be integers and maxScore must be positive');
  }
  if (rawScore < 0 || rawScore > maxScore) {
    throw new RangeError(`rawScore must be between 0 and ${maxScore}`);
  }
  const scaled = Math.round((rawScore / maxScore) * FULL_TEST_QUESTION_COUNT);
  const entry = ACADEMIC_READING_BANDS.find((row) => scaled >= row.minimumScore);
  return entry?.band ?? 0;
}

export function formatBand(band: number): string {
  return band.toFixed(1);
}
