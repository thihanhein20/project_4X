import type { Metadata } from 'next';
import { notFound, redirect } from 'next/navigation';

import { isAppError } from '@/lib/errors';
import { ExamLoader } from '@/modules/reading/ui/exam/exam-loader';
import { getContainer } from '@/server/container';
import { requireCandidatePage } from '@/server/session';

export const metadata: Metadata = { title: 'Reading test' };
export const dynamic = 'force-dynamic';

interface PageProps {
  params: Promise<{ attemptId: string }>;
}

export default async function AttemptPage({ params }: PageProps) {
  const { attemptId } = await params;
  const { candidate, accessCode } = await requireCandidatePage();

  const session = await getContainer()
    .reading.getAttemptSession(candidate.id, attemptId)
    .catch((error: unknown) => {
      if (isAppError(error, 'NOT_FOUND')) notFound();
      throw error;
    });

  if (session.attempt.status === 'SUBMITTED') redirect(`/reading/attempts/${attemptId}/results`);

  return (
    <ExamLoader
      attemptId={attemptId}
      testTitle={session.testTitle}
      mode={session.attempt.mode}
      accessCode={accessCode}
      passages={session.passages}
      initialAnswers={session.answers}
      deadlineAt={session.attempt.deadlineAt?.toISOString() ?? null}
      serverNow={new Date().toISOString()}
    />
  );
}
