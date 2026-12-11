import { NextResponse } from 'next/server';

import type { CandidateSessionResponse } from '@/modules/candidate/api-contract';
import { getContainer } from '@/server/container';
import { withErrorHandling } from '@/server/http';
import { startSession } from '@/server/session';

/** Creates a new candidate and signs them in with their freshly generated access code. */
export const POST = withErrorHandling(async () => {
  const { accessCode } = await getContainer().candidates.register();
  await startSession(accessCode);
  return NextResponse.json<CandidateSessionResponse>({ accessCode }, { status: 201 });
});
