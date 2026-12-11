'use client';

import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';

import { isAnswered, type AnswerMap } from './answer-sync';

export interface NavigatorPart {
  label: string;
  questionNumbers: readonly number[];
}

interface QuestionNavigatorProps {
  parts: readonly NavigatorPart[];
  answers: AnswerMap;
  activeQuestion: number | null;
  onSelect(questionNumber: number): void;
  onToggleFlag(questionNumber: number): void;
}

/** Bottom bar: one button per question, showing answered and flagged state. */
export function QuestionNavigator({
  parts,
  answers,
  activeQuestion,
  onSelect,
  onToggleFlag,
}: QuestionNavigatorProps) {
  const ordered = parts.flatMap((part) => part.questionNumbers);
  const position = activeQuestion === null ? -1 : ordered.indexOf(activeQuestion);
  const previous = position > 0 ? ordered[position - 1] : undefined;
  const next = position >= 0 && position < ordered.length - 1 ? ordered[position + 1] : undefined;
  const activeFlagged = activeQuestion !== null && answers[activeQuestion]?.flagged === true;

  return (
    <nav
      aria-label="Question navigation"
      className="border-border flex items-center gap-4 border-t bg-white px-4 py-2"
    >
      <Button
        variant={activeFlagged ? 'primary' : 'secondary'}
        size="sm"
        aria-pressed={activeFlagged}
        disabled={activeQuestion === null}
        onClick={() => activeQuestion !== null && onToggleFlag(activeQuestion)}
      >
        <FlagIcon />
        {activeQuestion === null ? 'Review' : `Review ${activeQuestion}`}
      </Button>

      <div className="flex min-w-0 flex-1 flex-wrap items-center gap-x-6 gap-y-2 overflow-x-auto">
        {parts.map((part) => (
          <div key={part.label} className="flex items-center gap-2">
            <span className="text-muted-foreground text-xs font-semibold whitespace-nowrap">
              {part.label}
            </span>
            <div className="flex flex-wrap gap-1">
              {part.questionNumbers.map((number) => {
                const state = answers[number];
                const answered = isAnswered(state);
                const flagged = state?.flagged === true;
                const current = number === activeQuestion;
                return (
                  <button
                    key={number}
                    type="button"
                    onClick={() => onSelect(number)}
                    aria-current={current ? 'step' : undefined}
                    aria-label={`Question ${number}${answered ? ', answered' : ''}${flagged ? ', flagged for review' : ''}`}
                    className={cn(
                      'relative h-7 min-w-7 rounded border px-1 text-xs font-semibold transition-colors',
                      answered
                        ? 'border-slate-700 bg-slate-700 text-white'
                        : 'hover:bg-muted border-slate-300 bg-white',
                      current && 'ring-primary ring-2 ring-offset-1',
                      flagged && 'rounded-full',
                    )}
                  >
                    {number}
                    {flagged && (
                      <span
                        aria-hidden
                        className="bg-warning absolute -top-1 -right-1 h-2.5 w-2.5 rounded-full border border-white"
                      />
                    )}
                  </button>
                );
              })}
            </div>
          </div>
        ))}
      </div>

      <div className="flex gap-1">
        <Button
          variant="secondary"
          size="icon"
          aria-label="Previous question"
          disabled={previous === undefined}
          onClick={() => previous !== undefined && onSelect(previous)}
        >
          ‹
        </Button>
        <Button
          variant="secondary"
          size="icon"
          aria-label="Next question"
          disabled={next === undefined}
          onClick={() => next !== undefined && onSelect(next)}
        >
          ›
        </Button>
      </div>
    </nav>
  );
}

function FlagIcon() {
  return (
    <svg aria-hidden viewBox="0 0 16 16" className="h-3.5 w-3.5" fill="currentColor">
      <path d="M3 1h1v14H3zM5 2h8l-2 3 2 3H5z" />
    </svg>
  );
}
