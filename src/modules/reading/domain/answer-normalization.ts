import type { WordLimit } from './content-schema';

const SURROUNDING_PUNCTUATION = /^[\s"'“”‘’.,;:!?()[\]-]+|[\s"'“”‘’.,;:!?()[\]-]+$/g;
const THOUSANDS_SEPARATOR = /(\d)[,\s](?=\d{3}(?!\d))/g;
const NUMBER_TOKEN = /^\d+([.,]\d+)?%?$/;

/** Maximum length of any stored answer. Protects storage from oversized payloads. */
export const MAX_ANSWER_LENGTH = 100;

/**
 * Normalises free-text answers for comparison: case-insensitive, whitespace-insensitive,
 * ignores surrounding punctuation and thousands separators ("800,000" equals "800000").
 */
export function normalizeText(value: string): string {
  return value
    .normalize('NFKC')
    .toLowerCase()
    .replace(/[‐-―]/g, '-')
    .replace(/\s+/g, ' ')
    .replace(SURROUNDING_PUNCTUATION, '')
    .replace(THOUSANDS_SEPARATOR, '$1')
    .trim();
}

/** Normalises the key of a selected option (TRUE/FALSE, A/B/C, i/ii/iii, ...). */
export function normalizeChoice(value: string): string {
  return value.trim().toUpperCase();
}

export function splitWords(value: string): string[] {
  const normalized = normalizeText(value);
  return normalized === '' ? [] : normalized.split(' ');
}

/** True when the answer respects the word limit stated in the instructions. */
export function isWithinWordLimit(value: string, limit: WordLimit): boolean {
  const tokens = splitWords(value);
  const numberIndex = limit.allowNumber ? tokens.findIndex((t) => NUMBER_TOKEN.test(t)) : -1;
  const wordCount = numberIndex === -1 ? tokens.length : tokens.length - 1;
  return wordCount <= limit.maxWords;
}
