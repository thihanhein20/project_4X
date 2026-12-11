import { redirect } from 'next/navigation';

import { SiteHeader } from '@/components/layout/site-header';
import { AccessPanel } from '@/modules/candidate/ui/access-panel';
import { getCandidateSession } from '@/server/session';

export const dynamic = 'force-dynamic';

const FEATURES = [
  {
    title: 'Real exam layout',
    text: 'Split-screen passages, highlighting, flagging and a 60-minute timer.',
  },
  {
    title: 'Instant marking',
    text: 'Raw score out of 40, an estimated band and an explanation for every answer.',
  },
  {
    title: 'Track progress',
    text: 'Accuracy by passage and question type, with your full test history.',
  },
];

export default async function HomePage() {
  if (await getCandidateSession()) redirect('/dashboard');

  return (
    <>
      <SiteHeader />
      <main className="mx-auto max-w-5xl px-4 py-12">
        <section className="mb-10 max-w-2xl">
          <p className="text-primary text-sm font-semibold tracking-wide uppercase">
            Practice. Progress. Perform.
          </p>
          <h1 className="mt-2 text-4xl font-bold tracking-tight">
            Computer-based IELTS Academic Reading practice
          </h1>
          <p className="text-muted-foreground mt-4 text-lg">
            Take timed reading tests in an interface modelled on the computer-delivered exam. No
            sign-up: your personal access code keeps your progress.
          </p>
        </section>

        <AccessPanel />

        <section className="mt-12 grid gap-6 sm:grid-cols-3">
          {FEATURES.map((feature) => (
            <div key={feature.title}>
              <h2 className="font-semibold">{feature.title}</h2>
              <p className="text-muted-foreground mt-1 text-sm">{feature.text}</p>
            </div>
          ))}
        </section>

        <p className="text-muted-foreground mt-12 text-xs">
          Project IX is independent and is not affiliated with or endorsed by any official IELTS
          test provider. Band scores are estimates.
        </p>
      </main>
    </>
  );
}
