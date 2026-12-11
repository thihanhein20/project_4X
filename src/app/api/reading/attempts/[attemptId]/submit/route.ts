import { NextResponse } from 'next/server';

import type { SubmitAttemptResponse } from '@/modules/reading/api-contract';
import { getContainer } from '@/server/container';
import { withErrorHandling } from '@/server/http';
import { requireCandidateApi } from '@/server/session';

interface Context {
  params: Promise<{ attemptId: string }>;
}

/** Idempotent: submitting twice returns the same submitted attempt. */
export const POST = withErrorHandling(async (_request: Request, { params }: Context) => {
  const { candidate } = await requireCandidateApi();
  const { attemptId } = await params;
  const attempt = await getContainer().reading.submitAttempt(candidate.id, attemptId);
  return NextResponse.json<SubmitAttemptResponse>({
    attemptId: attempt.id,
    status: attempt.status,
  });
});
