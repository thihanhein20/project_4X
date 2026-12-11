import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound, redirect } from 'next/navigation';

import { SiteHeader } from '@/components/layout/site-header';
import { buttonVariants } from '@/components/ui/button';
import { isAppError } from '@/lib/errors';
import { AccessCodeBadge } from '@/modules/candidate/ui/access-code-badge';
import { SignOutButton } from '@/modules/candidate/ui/sign-out-button';
import { ResultsView } from '@/modules/reading/ui/results/results-view';
import { getContainer } from '@/server/container';
import { requireCandidatePage } from '@/server/session';

export const metadata: Metadata = { title: 'Results' };
export const dynamic = 'force-dynamic';

interface PageProps {
  params: Promise<{ attemptId: string }>;
}

export default async function ResultsPage({ params }: PageProps) {
  const { attemptId } = await params;
  const { candidate, accessCode } = await requireCandidatePage();

  const review = await getContainer()
    .reading.getAttemptReview(candidate.id, attemptId)
    .catch((error: unknown) => {
      if (isAppError(error, 'NOT_FOUND')) notFound();
      // Not submitted yet: send the candidate back to the test.
      if (isAppError(error, 'CONFLICT')) redirect(`/reading/attempts/${attemptId}`);
      throw error;
    });

  return (
    <>
      <SiteHeader>
        <AccessCodeBadge code={accessCode} />
        <Link href="/dashboard" className={buttonVariants({ variant: 'secondary', size: 'sm' })}>
          Dashboard
        </Link>
        <SignOutButton />
      </SiteHeader>
      <main className="mx-auto max-w-5xl px-4 py-8">
        <ResultsView review={review} />
      </main>
    </>
  );
}
