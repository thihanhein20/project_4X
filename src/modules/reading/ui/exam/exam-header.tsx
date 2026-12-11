'use client';

import { Button } from '@/components/ui/button';
import { formatDuration } from '@/lib/format';
import { cn } from '@/lib/utils';

import type { SaveStatus } from './answer-saver';

const SAVE_STATUS_TEXT: Readonly<Record<SaveStatus, string>> = {
  idle: 'All answers saved',
  saving: 'Saving…',
  saved: 'All answers saved',
  retrying: 'Connection lost — retrying',
  locked: 'Submitted',
};

const FIVE_MINUTES_MS = 5 * 60_000;
const ONE_MINUTE_MS = 60_000;

interface ExamHeaderProps {
  testTitle: string;
  modeLabel: string;
  accessCode: string;
  remainingMs: number | null;
  saveStatus: SaveStatus;
  isFullscreen: boolean;
  onToggleFullscreen(): void;
  onSubmit(): void;
  submitDisabled: boolean;
}

export function ExamHeader({
  testTitle,
  modeLabel,
  accessCode,
  remainingMs,
  saveStatus,
  isFullscreen,
  onToggleFullscreen,
  onSubmit,
  submitDisabled,
}: ExamHeaderProps) {
  return (
    <header className="border-border flex h-14 shrink-0 items-center justify-between gap-4 border-b bg-white px-4">
      <div className="min-w-0">
        <p className="truncate text-sm font-semibold">{testTitle}</p>
        <p className="text-muted-foreground truncate text-xs">
          {modeLabel} · Code <span className="font-mono">{accessCode}</span>
        </p>
      </div>

      <Timer remainingMs={remainingMs} />

      <div className="flex items-center gap-3">
        <span
          role="status"
          aria-live="polite"
          className={cn(
            'text-xs',
            saveStatus === 'retrying' ? 'text-danger' : 'text-muted-foreground',
          )}
        >
          {SAVE_STATUS_TEXT[saveStatus]}
        </span>
        <Button variant="ghost" size="sm" onClick={onToggleFullscreen}>
          {isFullscreen ? 'Exit full screen' : 'Full screen'}
        </Button>
        <Button size="sm" onClick={onSubmit} disabled={submitDisabled}>
          Submit
        </Button>
      </div>
    </header>
  );
}

function Timer({ remainingMs }: { remainingMs: number | null }) {
  if (remainingMs === null) {
    return <span className="text-muted-foreground text-sm">Untimed</span>;
  }
  return (
    <div
      role="timer"
      aria-label="Time remaining"
      className={cn(
        'rounded-md px-3 py-1 font-mono text-lg font-semibold tabular-nums',
        remainingMs <= ONE_MINUTE_MS
          ? 'text-danger animate-pulse bg-red-100'
          : remainingMs <= FIVE_MINUTES_MS
            ? 'text-warning bg-amber-100'
            : 'bg-muted',
      )}
    >
      {formatDuration(remainingMs)}
    </div>
  );
}
