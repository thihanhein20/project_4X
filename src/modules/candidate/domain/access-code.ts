import { createHmac, randomInt } from 'node:crypto';

/**
 * Access codes let candidates return to their work without an account.
 *
 * Format: three groups of four characters, e.g. `K7QM-4XPD-92HT` (60 bits of entropy).
 * The alphabet leaves out characters that are easily confused: 0/O, 1/I/L and U.
 */
export const ACCESS_CODE_ALPHABET = '23456789ABCDEFGHJKMNPQRSTVWXYZ';
export const ACCESS_CODE_GROUPS = 3;
export const ACCESS_CODE_GROUP_LENGTH = 4;

const CODE_LENGTH = ACCESS_CODE_GROUPS * ACCESS_CODE_GROUP_LENGTH;
const VALID_CODE = new RegExp(`^[${ACCESS_CODE_ALPHABET}]{${CODE_LENGTH}}$`);

/** Returns a uniformly random integer in [0, max). Injected in tests for determinism. */
export type RandomIndex = (max: number) => number;

const secureRandomIndex: RandomIndex = (max) => randomInt(max);

export function generateAccessCode(random: RandomIndex = secureRandomIndex): string {
  let raw = '';
  for (let i = 0; i < CODE_LENGTH; i += 1) {
    raw += ACCESS_CODE_ALPHABET[random(ACCESS_CODE_ALPHABET.length)];
  }
  return formatAccessCode(raw);
}

/**
 * Converts user input into canonical form (upper case, no spaces or hyphens), or returns null
 * if it cannot be a valid code.
 */
export function normalizeAccessCode(input: string): string | null {
  const canonical = input.toUpperCase().replace(/[\s-]/g, '');
  return VALID_CODE.test(canonical) ? canonical : null;
}

/** Formats a canonical code for display: `K7QM4XPD92HT` → `K7QM-4XPD-92HT`. */
export function formatAccessCode(canonical: string): string {
  const groups = canonical.match(new RegExp(`.{1,${ACCESS_CODE_GROUP_LENGTH}}`, 'g')) ?? [];
  return groups.join('-');
}

/** Keyed digest used to look a code up without storing it in plain text. */
export function hashAccessCode(canonical: string, secret: string): string {
  return createHmac('sha256', secret).update(canonical).digest('hex');
}
