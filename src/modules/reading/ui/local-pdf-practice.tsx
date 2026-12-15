'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';

import { Button } from '@/components/ui/button';

const QUESTION_COUNT = 40;
const TEST_MINUTES = 60;
const MAX_PDF_BYTES = 32 * 1024 * 1024;
const TESTS = [
  { label: 'Test 1', firstPage: 16 },
  { label: 'Test 2', firstPage: 37 },
  { label: 'Test 3', firstPage: 59 },
  { label: 'Test 4', firstPage: 81 },
] as const;
type TestIndex = 0 | 1 | 2 | 3;

type Phase = 'setup' | 'active' | 'review';

/** PDF bytes stay in a local object URL; they are never sent to an API or stored on the server. */
export function LocalPdfPractice() {
  const [pdfUrl, setPdfUrl] = useState<string | null>(null);
  const [fileName, setFileName] = useState('');
  const [test, setTest] = useState<TestIndex>(0);
  const [phase, setPhase] = useState<Phase>('setup');
  const [secondsLeft, setSecondsLeft] = useState(TEST_MINUTES * 60);
  const [deadline, setDeadline] = useState<number | null>(null);
  const [activeQuestion, setActiveQuestion] = useState(1);
  const [answers, setAnswers] = useState<Record<number, string>>({});
  const [flagged, setFlagged] = useState<number[]>([]);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!pdfUrl) return;
    return () => URL.revokeObjectURL(pdfUrl);
  }, [pdfUrl]);

  useEffect(() => {
    if (phase !== 'active' || deadline === null) return;
    const updateRemaining = () => {
      const remaining = Math.max(0, Math.ceil((deadline - Date.now()) / 1000));
      setSecondsLeft(remaining);
      if (remaining === 0) setPhase('review');
    };
    updateRemaining();
    const interval = window.setInterval(updateRemaining, 1000);
    return () => window.clearInterval(interval);
  }, [phase, deadline]);

  function selectPdf(file?: File) {
    setError('');
    if (!file) return;
    if (file.type !== 'application/pdf' && !file.name.toLowerCase().endsWith('.pdf')) {
      setError('Choose a PDF file.');
      return;
    }
    if (file.size > MAX_PDF_BYTES) {
      setError('This PDF is larger than 32 MB. Choose a smaller file.');
      return;
    }
    setPdfUrl(URL.createObjectURL(file));
    setFileName(file.name);
  }

  function start() {
    if (!pdfUrl) {
      setError('Choose your Reading PDF first.');
      return;
    }
    const endAt = Date.now() + TEST_MINUTES * 60 * 1000;
    setDeadline(endAt);
    setSecondsLeft(Math.ceil((endAt - Date.now()) / 1000));
    setAnswers({});
    setFlagged([]);
    setActiveQuestion(1);
    setPhase('active');
    setError('');
  }

  function toggleFlag(question: number) {
    setFlagged((current) =>
      current.includes(question) ? current.filter((n) => n !== question) : [...current, question],
    );
  }

  const answeredCount = Object.values(answers).filter((answer) => answer.trim()).length;
  const time = `${String(Math.floor(secondsLeft / 60)).padStart(2, '0')}:${String(secondsLeft % 60).padStart(2, '0')}`;
  const pageSource = pdfUrl ? `${pdfUrl}#page=${TESTS[test].firstPage}&toolbar=0&navpanes=0` : null;

  return (
    <section className="space-y-4">
      {phase === 'setup' && (
        <div className="border-border rounded-xl border bg-white p-5 shadow-sm">
          <h2 className="text-lg font-semibold">Set up your practice session</h2>
          <p className="text-muted-foreground mt-1 max-w-3xl text-sm">
            Select the Cambridge IELTS 17 Academic test in your PDF. The PDF is opened locally in
            this browser; it is not uploaded, saved to your account, or sent to the server.
          </p>
          <div className="mt-5 flex flex-wrap items-end gap-4">
            <label className="grid gap-1.5 text-sm font-medium">
              Choose test
              <select
                value={test}
                onChange={(event) => setTest(Number(event.target.value) as TestIndex)}
                className="border-border h-10 min-w-40 rounded-md border bg-white px-3"
              >
                {TESTS.map((item, index) => (
                  <option key={item.label} value={index}>
                    {item.label}
                  </option>
                ))}
              </select>
            </label>
            <label className="grid gap-1.5 text-sm font-medium">
              Reading PDF (32 MB max)
              <input
                type="file"
                accept="application/pdf,.pdf"
                onChange={(event) => selectPdf(event.target.files?.[0])}
                className="border-border h-10 max-w-full rounded-md border bg-white px-2 py-1.5 text-sm file:mr-3 file:rounded file:border-0 file:bg-slate-100 file:px-2 file:py-1"
              />
            </label>
            {pdfUrl && (
              <span className="text-muted-foreground max-w-64 truncate text-sm">{fileName}</span>
            )}
            <Button onClick={start}>Start 60-minute test</Button>
            <Link className="text-primary text-sm underline underline-offset-4" href="/dashboard">
              Back to dashboard
            </Link>
          </div>
          {error && (
            <p role="alert" className="text-danger mt-3 text-sm">
              {error}
            </p>
          )}
          <p className="text-muted-foreground mt-4 text-xs">
            Tests begin on PDF pages 16, 37, 59 and 81 respectively. Check that you are on the
            Reading section before starting. Answers are held in this tab only and are not
            automatically marked.
          </p>
        </div>
      )}

      {phase !== 'setup' && (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-t-lg bg-slate-900 px-4 py-3 text-white">
          <div>
            <p className="text-sm font-semibold">
              Cambridge IELTS 17 · Academic Reading · {TESTS[test].label}
            </p>
            <p className="text-xs text-slate-300">
              {answeredCount} of {QUESTION_COUNT} answered
            </p>
          </div>
          <div className="flex items-center gap-3">
            <span role="timer" aria-live="off" className="font-mono text-lg tabular-nums">
              {time}
            </span>
            {phase === 'active' ? (
              <Button size="sm" variant="secondary" onClick={() => setPhase('review')}>
                Finish test
              </Button>
            ) : (
              <Button size="sm" variant="secondary" onClick={() => setPhase('setup')}>
                New session
              </Button>
            )}
          </div>
        </div>
      )}

      {phase === 'active' && pageSource && (
        <div className="grid min-h-[70vh] gap-4 lg:grid-cols-[minmax(0,1.35fr)_minmax(360px,0.8fr)]">
          <div className="border-border min-h-[60vh] overflow-hidden rounded-lg border bg-white">
            <iframe
              title={`${fileName} · ${TESTS[test].label} Reading pages`}
              src={pageSource}
              className="h-[70vh] w-full"
            />
          </div>
          <div className="border-border flex min-h-[60vh] flex-col rounded-lg border bg-white">
            <div className="border-border flex items-center justify-between border-b px-4 py-3">
              <div>
                <h2 className="font-semibold">Answer sheet</h2>
                <p className="text-muted-foreground text-xs">
                  Question {activeQuestion} of {QUESTION_COUNT}
                </p>
              </div>
              <Button
                size="sm"
                variant={flagged.includes(activeQuestion) ? 'primary' : 'secondary'}
                onClick={() => toggleFlag(activeQuestion)}
              >
                {flagged.includes(activeQuestion) ? 'Flagged' : 'Flag for review'}
              </Button>
            </div>
            <div className="flex flex-1 flex-col p-5">
              <label htmlFor="current-answer" className="text-sm font-medium">
                Your answer
              </label>
              <input
                id="current-answer"
                value={answers[activeQuestion] ?? ''}
                onChange={(event) =>
                  setAnswers((current) => ({ ...current, [activeQuestion]: event.target.value }))
                }
                autoComplete="off"
                spellCheck={false}
                className="border-border focus-visible:outline-primary mt-2 h-11 rounded-md border px-3 focus-visible:outline-2"
                placeholder="Type your answer"
              />
              <div
                className="mt-6 grid grid-cols-8 gap-2 sm:grid-cols-10"
                aria-label="Question navigation"
              >
                {Array.from({ length: QUESTION_COUNT }, (_, index) => index + 1).map((question) => (
                  <button
                    type="button"
                    key={question}
                    onClick={() => setActiveQuestion(question)}
                    aria-label={`Question ${question}${answers[question]?.trim() ? ', answered' : ', unanswered'}${flagged.includes(question) ? ', flagged' : ''}`}
                    aria-current={question === activeQuestion ? 'step' : undefined}
                    className={`relative h-9 rounded border text-sm font-medium ${question === activeQuestion ? 'border-blue-700 bg-blue-50 text-blue-800' : answers[question]?.trim() ? 'border-green-700 bg-green-50 text-green-800' : 'border-slate-300 bg-white'}`}
                  >
                    {question}
                    {flagged.includes(question) && (
                      <span className="absolute -top-1 -right-1 h-2.5 w-2.5 rounded-full bg-amber-500" />
                    )}
                  </button>
                ))}
              </div>
              <div className="mt-auto flex justify-between gap-2 pt-8">
                <Button
                  variant="secondary"
                  disabled={activeQuestion === 1}
                  onClick={() => setActiveQuestion((q) => q - 1)}
                >
                  Previous
                </Button>
                <Button
                  disabled={activeQuestion === QUESTION_COUNT}
                  onClick={() => setActiveQuestion((q) => q + 1)}
                >
                  Next
                </Button>
              </div>
            </div>
          </div>
        </div>
      )}

      {phase === 'review' && (
        <div className="border-border rounded-xl border bg-white p-5 shadow-sm">
          <h2 className="text-xl font-bold">Review your answers</h2>
          <p className="text-muted-foreground mt-1 text-sm">
            {answeredCount} answered · {QUESTION_COUNT - answeredCount} blank · {flagged.length}{' '}
            flagged. This practice sheet does not mark answers. Use the answer key in your book to
            check your work.
          </p>
          <div className="mt-5 grid grid-cols-5 gap-2 sm:grid-cols-8 md:grid-cols-10">
            {Array.from({ length: QUESTION_COUNT }, (_, index) => index + 1).map((question) => (
              <div key={question} className="border-border min-h-16 rounded-md border p-2 text-xs">
                <p className="font-semibold">
                  {question}
                  {flagged.includes(question) ? ' · Flagged' : ''}
                </p>
                <p className="mt-1 break-words">{answers[question]?.trim() || '—'}</p>
              </div>
            ))}
          </div>
          <div className="mt-5 flex gap-3">
            <Button variant="secondary" onClick={() => setPhase('active')}>
              Return to test
            </Button>
            <Button onClick={() => setPhase('setup')}>Start another session</Button>
          </div>
        </div>
      )}
    </section>
  );
}
