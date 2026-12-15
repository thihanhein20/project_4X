import type { Metadata } from 'next';

import { SiteHeader } from '@/components/layout/site-header';
import { AccessCodeBadge } from '@/modules/candidate/ui/access-code-badge';
import { SignOutButton } from '@/modules/candidate/ui/sign-out-button';
import { LocalPdfPractice } from '@/modules/reading/ui/local-pdf-practice';
import { requireCandidatePage } from '@/server/session';

export const metadata: Metadata = { title: 'PDF practice' };
export const dynamic = 'force-dynamic';

export default async function PdfPracticePage() {
  const { accessCode } = await requireCandidatePage();

  return (
    <>
      <SiteHeader>
        <AccessCodeBadge code={accessCode} />
        <SignOutButton />
      </SiteHeader>
      <main className="mx-auto max-w-[1600px] space-y-4 px-4 py-5">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">
            IELTS Academic Reading · PDF practice
          </h1>
          <p className="text-muted-foreground mt-1 text-sm">
            Use your own practice book in a computer-style split view with a 60-minute answer sheet.
          </p>
        </div>
        <LocalPdfPractice />
      </main>
    </>
  );
}
