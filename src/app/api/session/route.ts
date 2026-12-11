import { NextResponse } from 'next/server';

import { unauthorized } from '@/lib/errors';
import {
  signInRequestSchema,
  type CandidateSessionResponse,
} from '@/modules/candidate/api-contract';
import { formatAccessCode, normalizeAccessCode } from '@/modules/candidate/domain/access-code';
import { getContainer } from '@/server/container';
import { parseJsonBody, withErrorHandling } from '@/server/http';
import { endSession, startSession } from '@/server/session';

/** Signs in with an existing access code. */
export const POST = withErrorHandling(async (request: Request) => {
  const { accessCode } = await parseJsonBody(request, signInRequestSchema);
  const candidate = await getContainer().candidates.signIn(accessCode);
  const canonical = normalizeAccessCode(accessCode);
  if (!candidate || !canonical) {
    throw unauthorized('We could not find that access code. Check it and try again.');
  }
  await startSession(canonical);
  return NextResponse.json<CandidateSessionResponse>({ accessCode: formatAccessCode(canonical) });
});

/** Signs out on this device. The access code keeps working elsewhere. */
export const DELETE = withErrorHandling(async () => {
  await endSession();
  return new NextResponse(null, { status: 204 });
});
