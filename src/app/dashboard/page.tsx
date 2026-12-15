import type { Metadata } from 'next';
import Link from 'next/link';

import { SiteHeader } from '@/components/layout/site-header';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { AccessCodeBadge } from '@/modules/candidate/ui/access-code-badge';
import { SignOutButton } from '@/modules/candidate/ui/sign-out-button';
import { MODE_DURATION_MS } from '@/modules/reading/domain/attempt-policy';
import { AttemptHistory } from '@/modules/reading/ui/attempt-history';
import { StartAttemptButton } from '@/modules/reading/ui/start-attempt-button';
import { getContainer } from '@/server/container';
import { requireCandidatePage } from '@/server/session';

export const metadata: Metadata = { title: 'Dashboard' };
export const dynamic = 'force-dynamic';

const minutes = (ms: number | null) => (ms === null ? 0 : ms / 60_000);

export default async function DashboardPage() {
  const { candidate, accessCode } = await requireCandidatePage();
  const { reading } = getContainer();
  const [tests, history] = await Promise.all([
    reading.listTests(),
    reading.listHistory(candidate.id),
  ]);

  return (
    <>
      <SiteHeader>
        <AccessCodeBadge code={accessCode} />
        <SignOutButton />
      </SiteHeader>
      <main className="mx-auto max-w-5xl space-y-8 px-4 py-8">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Academic Reading</h1>
          <p className="text-muted-foreground mt-1">
            Choose a full test, practise a single passage, or work without a timer.
          </p>
        </div>

        <Card>
          <CardHeader>
            <CardTitle>Practise with your own IELTS book</CardTitle>
            <CardDescription>
              Open a Reading PDF beside a 60-minute answer sheet. Your PDF stays in this browser and
              is not uploaded to the site.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Link
              href="/reading/pdf-practice"
              className="bg-primary text-primary-foreground inline-flex h-9 items-center rounded-md px-4 text-sm font-medium hover:bg-blue-800"
            >
              Open PDF practice
            </Link>
          </CardContent>
        </Card>

        <section aria-labelledby="tests-heading" className="space-y-4">
          <h2 id="tests-heading" className="sr-only">
            Available tests
          </h2>
          {tests.map((test) => (
            <Card key={test.slug} data-testid={`test-${test.slug}`}>
              <CardHeader>
                <CardTitle>{test.title}</CardTitle>
                {test.description && <CardDescription>{test.description}</CardDescription>}
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex flex-wrap gap-3">
                  <StartAttemptButton testSlug={test.slug} mode="FULL_TEST">
                    Full test · {minutes(MODE_DURATION_MS.FULL_TEST)} min · {test.questionCount}{' '}
                    questions
                  </StartAttemptButton>
                  <StartAttemptButton testSlug={test.slug} mode="UNTIMED" variant="secondary">
                    Untimed practice
                  </StartAttemptButton>
                </div>
                <div>
                  <p className="text-muted-foreground mb-2 text-xs font-medium uppercase">
                    Passage practice · {minutes(MODE_DURATION_MS.PASSAGE_PRACTICE)} min each
                  </p>
                  <div className="flex flex-wrap gap-3">
                    {test.passages.map((passage) => (
                      <StartAttemptButton
                        key={passage.index}
                        testSlug={test.slug}
                        mode="PASSAGE_PRACTICE"
                        passageIndex={passage.index}
                        variant="secondary"
                      >
                        {passage.index + 1}. {passage.title} ({passage.questionCount})
                      </StartAttemptButton>
                    ))}
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </section>

        <Card>
          <CardHeader>
            <CardTitle>Your history</CardTitle>
            <CardDescription>
              Signed in with access code <span className="font-mono">{accessCode}</span>. Use it on
              any device to see these results.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <AttemptHistory attempts={history} />
          </CardContent>
        </Card>
      </main>
    </>
  );
}
