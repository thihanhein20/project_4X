import 'server-only';

import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import { cache } from 'react';

import { unauthorized } from '@/lib/errors';
import { formatAccessCode, normalizeAccessCode } from '@/modules/candidate/domain/access-code';
import type { Candidate } from '@/modules/candidate/domain/candidate';

import { getContainer } from './container';

export const ACCESS_CODE_COOKIE = 'ix_access_code';
const ONE_YEAR_IN_SECONDS = 60 * 60 * 24 * 365;

export interface CandidateSession {
  candidate: Candidate;
  /** Display form, e.g. `K7QM-4XPD-92HT`. */
  accessCode: string;
}

/**
 * The access code is the candidate's only credential, so the cookie holding it is
 * HTTP-only (unreadable by scripts) and SameSite=Lax (not sent on cross-site POSTs).
 */
export async function startSession(accessCode: string): Promise<void> {
  const canonical = normalizeAccessCode(accessCode);
  if (!canonical) throw new Error('Cannot start a session with an invalid access code');
  (await cookies()).set(ACCESS_CODE_COOKIE, canonical, {
    httpOnly: true,
    sameSite: 'lax',
    secure: process.env.NODE_ENV === 'production',
    path: '/',
    maxAge: ONE_YEAR_IN_SECONDS,
  });
}

export async function endSession(): Promise<void> {
  (await cookies()).delete(ACCESS_CODE_COOKIE);
}

/** The signed-in candidate, resolved once per request. */
export const getCandidateSession = cache(async (): Promise<CandidateSession | null> => {
  const stored = (await cookies()).get(ACCESS_CODE_COOKIE)?.value;
  const canonical = stored ? normalizeAccessCode(stored) : null;
  if (!canonical) return null;
  const candidate = await getContainer().candidates.findByAccessCode(canonical);
  return candidate ? { candidate, accessCode: formatAccessCode(canonical) } : null;
});

/** For pages: sends visitors without a valid code back to the home page. */
export async function requireCandidatePage(): Promise<CandidateSession> {
  const session = await getCandidateSession();
  if (!session) redirect('/');
  return session;
}

/** For route handlers: rejects requests without a valid code with 401. */
export async function requireCandidateApi(): Promise<CandidateSession> {
  const session = await getCandidateSession();
  if (!session) throw unauthorized();
  return session;
}
