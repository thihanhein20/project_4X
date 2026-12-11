'use client';

import { useRouter } from 'next/navigation';
import { useCallback, useEffect, useMemo, useState } from 'react';

import { apiRequest, ApiError } from '@/lib/api-client';

import type { AnswerEntry, SubmitAttemptResponse } from '../../api-contract';
import type { SessionPassage } from '../../application/reading-service';
import { MODE_LABELS, type AttemptMode } from '../../domain/attempt-policy';
import { questionNumbersOf } from '../../domain/question-catalog';

import { isAnswered } from './answer-sync';
import { ExamHeader } from './exam-header';
import { PassageView } from './passage-view';
import { QuestionNavigator, type NavigatorPart } from './question-navigator';
import { QuestionPanel } from './question-panel';
import { SplitPane } from './split-pane';
import { SubmitDialog } from './submit-dialog';
import { useAnswerStore } from './use-answer-store';
import { useCountdown } from './use-countdown';
import { useFullscreen } from './use-fullscreen';
import { useHighlights } from './use-highlights';

export interface ExamShellProps {
  attemptId: string;
  testTitle: string;
  mode: AttemptMode;
  accessCode: string;
  passages: SessionPassage[];
  initialAnswers: AnswerEntry[];
  /** ISO timestamps. `deadlineAt` is null for untimed practice. */
  deadlineAt: string | null;
  serverNow: string;
}

type SubmitState =
  | { phase: 'idle' }
  | { phase: 'confirming' }
  | { phase: 'submitting'; reason: 'manual' | 'timeout' };

/** The computer-based reading exam screen. Runs in the browser only. */
export function ExamShell({
  attemptId,
  testTitle,
  mode,
  accessCode,
  passages,
  initialAnswers,
  deadlineAt,
  serverNow,
}: ExamShellProps) {
  const router = useRouter();
  const resultsUrl = `/reading/attempts/${attemptId}/results`;

  const { answers, status, setValue, toggleFlag, flush } = useAnswerStore(
    attemptId,
    initialAnswers,
  );
  const highlights = useHighlights(attemptId);
  const fullscreen = useFullscreen();

  const parts: NavigatorPart[] = useMemo(
    () =>
      passages.map(({ index, passage }) => ({
        label: `Part ${index + 1}`,
        questionNumbers: questionNumbersOf(passage),
      })),
    [passages],
  );
  const allQuestions = useMemo(() => parts.flatMap((p) => p.questionNumbers), [parts]);

  const [activePart, setActivePart] = useState(0);
  const [activeQuestion, setActiveQuestion] = useState<number | null>(allQuestions[0] ?? null);
  const [scrollTarget, setScrollTarget] = useState<{ question: number } | null>(null);
  const [submitState, setSubmitState] = useState<SubmitState>({ phase: 'idle' });
  const [submitError, setSubmitError] = useState<string | null>(null);

  const submit = useCallback(
    async (reason: 'manual' | 'timeout') => {
      setSubmitState({ phase: 'submitting', reason });
      setSubmitError(null);
      await flush();
      try {
        await apiRequest<SubmitAttemptResponse>(`/api/reading/attempts/${attemptId}/submit`, {
          method: 'POST',
        });
        router.replace(resultsUrl);
      } catch (error) {
        setSubmitError(
          error instanceof ApiError
            ? error.message
            : 'Could not submit. Check your connection and try again.',
        );
        setSubmitState({ phase: 'confirming' });
      }
    },
    [attemptId, flush, resultsUrl, router],
  );

  const onExpire = useCallback(() => void submit('timeout'), [submit]);
  const remainingMs = useCountdown(deadlineAt, serverNow, onExpire);

  // The server refused a save because the attempt is closed (e.g. submitted in another tab).
  useEffect(() => {
    if (status === 'locked') router.replace(resultsUrl);
  }, [status, router, resultsUrl]);

  // Bring the selected question into view once its passage is showing.
  useEffect(() => {
    if (!scrollTarget) return;
    const element = document.getElementById(`question-${scrollTarget.question}`);
    element?.scrollIntoView({ block: 'center', behavior: 'smooth' });
    element?.querySelector<HTMLElement>('input, select')?.focus({ preventScroll: true });
  }, [scrollTarget, activePart]);

  const goToQuestion = useCallback(
    (question: number) => {
      const part = parts.findIndex((p) => p.questionNumbers.includes(question));
      if (part === -1) return;
      setActivePart(part);
      setActiveQuestion(question);
      setScrollTarget({ question });
    },
    [parts],
  );

  const current = passages[activePart];
  if (!current) return null;

  const answeredCount = allQuestions.filter((n) => isAnswered(answers[n])).length;
  const flaggedCount = allQuestions.filter((n) => answers[n]?.flagged).length;
  const submitting = submitState.phase === 'submitting';

  return (
    <div className="flex h-screen flex-col bg-white">
      <ExamHeader
        testTitle={testTitle}
        modeLabel={MODE_LABELS[mode]}
        accessCode={accessCode}
        remainingMs={remainingMs}
        saveStatus={status}
        isFullscreen={fullscreen.isFullscreen}
        onToggleFullscreen={fullscreen.toggle}
        onSubmit={() => setSubmitState({ phase: 'confirming' })}
        submitDisabled={submitting}
      />

      <SplitPane
        key={current.index}
        left={
          <PassageView
            passage={current.passage}
            passageNumber={current.index + 1}
            highlights={highlights.highlightsFor(current.index)}
            onHighlight={(ranges) => highlights.add(current.index, ranges)}
            onRemoveHighlight={(paragraph, offset) =>
              highlights.removeAt(current.index, paragraph, offset)
            }
          />
        }
        right={
          <QuestionPanel
            passage={current.passage}
            answers={answers}
            activeQuestion={activeQuestion}
            onAnswer={setValue}
            onFocusQuestion={setActiveQuestion}
          />
        }
      />

      <QuestionNavigator
        parts={parts}
        answers={answers}
        activeQuestion={activeQuestion}
        onSelect={goToQuestion}
        onToggleFlag={toggleFlag}
      />

      <SubmitDialog
        open={submitState.phase === 'confirming' || (submitting && submitState.reason === 'manual')}
        answeredCount={answeredCount}
        totalCount={allQuestions.length}
        flaggedCount={flaggedCount}
        pending={submitting}
        error={submitError}
        onCancel={() => setSubmitState({ phase: 'idle' })}
        onConfirm={() => void submit('manual')}
      />

      {submitting && submitState.reason === 'timeout' && (
        <div
          role="alert"
          className="fixed inset-0 z-30 flex items-center justify-center bg-slate-900/60"
        >
          <div className="rounded-xl bg-white p-6 text-center shadow-xl">
            <p className="text-lg font-semibold">Time is up</p>
            <p className="text-muted-foreground mt-1 text-sm">Submitting your answers…</p>
          </div>
        </div>
      )}
    </div>
  );
}
