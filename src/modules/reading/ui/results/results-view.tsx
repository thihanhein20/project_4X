import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { formatDateTime, formatElapsed } from '@/lib/format';

import type { AttemptReview } from '../../application/reading-service';
import { MODE_LABELS } from '../../domain/attempt-policy';
import { formatBand } from '../../domain/band-score';
import { QUESTION_TYPE_LABELS } from '../../domain/question-type-labels';
import type { QuestionReview, ScoreBreakdown } from '../../domain/results';

const percentage = ({ correct, total }: ScoreBreakdown) =>
  total === 0 ? 0 : Math.round((correct / total) * 100);

export function ResultsView({ review }: { review: AttemptReview }) {
  const { attempt, result, testTitle, passages } = review;
  const timeTaken =
    attempt.submittedAt === null
      ? null
      : attempt.submittedAt.getTime() - attempt.startedAt.getTime();
  const isFullTest = result.maxScore === 40;

  return (
    <div className="space-y-8">
      <div>
        <p className="text-muted-foreground text-sm">
          {MODE_LABELS[attempt.mode]}
          {attempt.submittedAt && ` · Submitted ${formatDateTime(attempt.submittedAt)}`}
        </p>
        <h1 className="mt-1 text-2xl font-bold tracking-tight">{testTitle}</h1>
      </div>

      <section aria-label="Summary" className="grid gap-4 sm:grid-cols-4">
        <Stat
          label="Raw score"
          value={`${result.rawScore} / ${result.maxScore}`}
          testId="raw-score"
        />
        <Stat
          label="Estimated band"
          value={formatBand(result.band)}
          hint={isFullTest ? undefined : 'Scaled from a partial test'}
          testId="band-score"
        />
        <Stat
          label="Accuracy"
          value={`${percentage({ correct: result.rawScore, total: result.maxScore })}%`}
        />
        <Stat label="Time taken" value={timeTaken === null ? '—' : formatElapsed(timeTaken)} />
      </section>

      <div className="grid gap-6 md:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>By passage</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {result.byPassage.map((row) => (
              <BreakdownBar
                key={row.passageIndex}
                label={`${row.passageIndex + 1}. ${row.title}`}
                score={row}
              />
            ))}
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle>By question type</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {result.byType.map((row) => (
              <BreakdownBar key={row.type} label={QUESTION_TYPE_LABELS[row.type]} score={row} />
            ))}
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Answer review</CardTitle>
          <CardDescription>
            Your answers, the accepted answers and where to find them in the passage. Band scores
            are estimates and may differ from an official test.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-8">
          {passages.map((passage) => (
            <section key={passage.index} aria-labelledby={`review-passage-${passage.index}`}>
              <h3 id={`review-passage-${passage.index}`} className="mb-3 font-semibold">
                Passage {passage.index + 1}: {passage.title}
              </h3>
              <ol className="space-y-3">
                {result.questions
                  .filter((q) => q.passageIndex === passage.index)
                  .map((question) => (
                    <ReviewItem key={question.number} question={question} />
                  ))}
              </ol>
            </section>
          ))}
        </CardContent>
      </Card>
    </div>
  );
}

function Stat({
  label,
  value,
  hint,
  testId,
}: {
  label: string;
  value: string;
  hint?: string;
  testId?: string;
}) {
  return (
    <Card className="p-5">
      <p className="text-muted-foreground text-xs font-medium tracking-wide uppercase">{label}</p>
      <p className="mt-1 text-3xl font-bold tabular-nums" data-testid={testId}>
        {value}
      </p>
      {hint && <p className="text-muted-foreground mt-1 text-xs">{hint}</p>}
    </Card>
  );
}

function BreakdownBar({ label, score }: { label: string; score: ScoreBreakdown }) {
  const percent = percentage(score);
  return (
    <div>
      <div className="flex justify-between gap-4 text-sm">
        <span className="truncate">{label}</span>
        <span className="font-medium whitespace-nowrap tabular-nums">
          {score.correct} / {score.total}
        </span>
      </div>
      <div
        className="bg-muted mt-1 h-2 overflow-hidden rounded-full"
        role="meter"
        aria-label={label}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={percent}
      >
        <div className="bg-primary h-full rounded-full" style={{ width: `${percent}%` }} />
      </div>
    </div>
  );
}

function ReviewItem({ question }: { question: QuestionReview }) {
  return (
    <li
      className={`rounded-lg border p-4 ${question.correct ? 'border-green-200 bg-green-50/50' : 'border-red-200 bg-red-50/50'}`}
      data-testid={`review-${question.number}`}
    >
      <div className="flex flex-wrap items-center gap-2">
        <span className="flex h-7 min-w-7 items-center justify-center rounded border border-slate-400 bg-white px-1 text-sm font-bold">
          {question.number}
        </span>
        <Badge variant={question.correct ? 'success' : 'danger'}>
          {question.correct ? 'Correct' : 'Incorrect'}
        </Badge>
        <Badge>{QUESTION_TYPE_LABELS[question.type]}</Badge>
        {question.flagged && <Badge variant="warning">Flagged</Badge>}
      </div>
      <p className="mt-2 text-sm">{question.prompt}</p>
      <dl className="mt-2 grid gap-1 text-sm sm:grid-cols-[8rem_1fr]">
        <dt className="text-muted-foreground">Your answer</dt>
        <dd className="font-medium">
          {question.response || <span className="text-muted-foreground italic">No answer</span>}
        </dd>
        <dt className="text-muted-foreground">Correct answer</dt>
        <dd className="font-medium">{question.acceptedAnswers.join(' / ')}</dd>
        <dt className="text-muted-foreground">Explanation</dt>
        <dd>{question.explanation}</dd>
      </dl>
    </li>
  );
}
