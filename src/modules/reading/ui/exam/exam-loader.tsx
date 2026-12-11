'use client';

import dynamic from 'next/dynamic';

import type { ExamShellProps } from './exam-shell';

/**
 * The exam restores unsaved answers and highlights from local storage while it initialises,
 * so it is rendered in the browser only.
 */
const ExamShell = dynamic(() => import('./exam-shell').then((m) => m.ExamShell), {
  ssr: false,
  loading: () => (
    <div className="text-muted-foreground flex h-screen items-center justify-center">
      Loading your test…
    </div>
  ),
});

export function ExamLoader(props: ExamShellProps) {
  return <ExamShell {...props} />;
}
