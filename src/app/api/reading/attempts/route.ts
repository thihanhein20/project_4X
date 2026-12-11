import { NextResponse } from 'next/server';

import {
  startAttemptRequestSchema,
  type StartAttemptResponse,
} from '@/modules/reading/api-contract';
import { getContainer } from '@/server/container';
import { parseJsonBody, withErrorHandling } from '@/server/http';
import { requireCandidateApi } from '@/server/session';

export const POST = withErrorHandling(async (request: Request) => {
  const { candidate } = await requireCandidateApi();
  const input = await parseJsonBody(request, startAttemptRequestSchema);
  const attempt = await getContainer().reading.startAttempt(candidate.id, input);
  return NextResponse.json<StartAttemptResponse>({ attemptId: attempt.id }, { status: 201 });
});
