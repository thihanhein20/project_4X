import { NextResponse } from 'next/server';

import { saveAnswersRequestSchema, type SaveAnswersResponse } from '@/modules/reading/api-contract';
import { getContainer } from '@/server/container';
import { parseJsonBody, withErrorHandling } from '@/server/http';
import { requireCandidateApi } from '@/server/session';

interface Context {
  params: Promise<{ attemptId: string }>;
}

/** Autosave endpoint: stores the latest value and flag for each question sent. */
export const PUT = withErrorHandling(async (request: Request, { params }: Context) => {
  const { candidate } = await requireCandidateApi();
  const { attemptId } = await params;
  const { answers } = await parseJsonBody(request, saveAnswersRequestSchema);
  const { savedAt } = await getContainer().reading.saveAnswers(candidate.id, attemptId, answers);
  return NextResponse.json<SaveAnswersResponse>({ savedAt: savedAt.toISOString() });
});
