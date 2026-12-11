import Link from 'next/link';

import { Badge } from '@/components/ui/badge';
import { buttonVariants } from '@/components/ui/button';
import { formatDateTime } from '@/lib/format';

import type { AttemptWithTest } from '../application/ports';
import { MODE_LABELS } from '../domain/attempt-policy';
import { formatBand } from '../domain/band-score';

export function AttemptHistory({ attempts }: { attempts: AttemptWithTest[] }) {
  if (attempts.length === 0) {
    return (
      <p className="text-muted-foreground text-sm">
        No attempts yet. Start a test above and your results will appear here.
      </p>
    );
  }

  return (
    <div className="overflow-x-auto">
      <table className="w-full text-left text-sm">
        <thead className="border-border text-muted-foreground border-b text-xs uppercase">
          <tr>
            <th className="py-2 pr-4 font-medium">Started</th>
            <th className="py-2 pr-4 font-medium">Test</th>
            <th className="py-2 pr-4 font-medium">Mode</th>
            <th className="py-2 pr-4 font-medium">Score</th>
            <th className="py-2 pr-4 font-medium">Band</th>
            <th className="py-2 font-medium">
              <span className="sr-only">Action</span>
            </th>
          </tr>
        </thead>
        <tbody>
          {attempts.map((attempt) => {
            const submitted = attempt.status === 'SUBMITTED';
            return (
              <tr key={attempt.id} className="border-border border-b last:border-0">
                <td className="py-3 pr-4 whitespace-nowrap">{formatDateTime(attempt.startedAt)}</td>
                <td className="py-3 pr-4">
                  {attempt.testTitle}
                  {attempt.passageIndex !== null && (
                    <span className="text-muted-foreground">
                      {' '}
                      · Passage {attempt.passageIndex + 1}
                    </span>
                  )}
                </td>
                <td className="py-3 pr-4">{MODE_LABELS[attempt.mode]}</td>
                <td className="py-3 pr-4">
                  {submitted ? (
                    `${attempt.rawScore} / ${attempt.maxScore}`
                  ) : (
                    <Badge variant="warning">In progress</Badge>
                  )}
                </td>
                <td className="py-3 pr-4 font-semibold">
                  {submitted && attempt.bandScore !== null ? formatBand(attempt.bandScore) : '—'}
                </td>
                <td className="py-3 text-right">
                  <Link
                    href={
                      submitted
                        ? `/reading/attempts/${attempt.id}/results`
                        : `/reading/attempts/${attempt.id}`
                    }
                    className={buttonVariants({ variant: 'secondary', size: 'sm' })}
                  >
                    {submitted ? 'Review' : 'Continue'}
                  </Link>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
