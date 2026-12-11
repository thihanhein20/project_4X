'use client';

import { useCallback, useRef, useState, type KeyboardEvent, type ReactNode } from 'react';

const MIN_PERCENT = 25;
const MAX_PERCENT = 75;
const KEYBOARD_STEP = 5;

const clamp = (value: number) => Math.min(MAX_PERCENT, Math.max(MIN_PERCENT, value));

/** Two independently scrolling panels separated by a draggable, keyboard-accessible divider. */
export function SplitPane({ left, right }: { left: ReactNode; right: ReactNode }) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [leftPercent, setLeftPercent] = useState(50);

  const resizeTo = useCallback((clientX: number) => {
    const bounds = containerRef.current?.getBoundingClientRect();
    if (!bounds || bounds.width === 0) return;
    setLeftPercent(clamp(((clientX - bounds.left) / bounds.width) * 100));
  }, []);

  function onKeyDown(event: KeyboardEvent<HTMLDivElement>) {
    if (event.key === 'ArrowLeft') setLeftPercent((p) => clamp(p - KEYBOARD_STEP));
    else if (event.key === 'ArrowRight') setLeftPercent((p) => clamp(p + KEYBOARD_STEP));
    else return;
    event.preventDefault();
  }

  return (
    <div ref={containerRef} className="flex min-h-0 flex-1">
      <section
        aria-label="Reading passage"
        className="min-w-0 overflow-y-auto"
        style={{ width: `${leftPercent}%` }}
      >
        {left}
      </section>
      <div
        role="separator"
        aria-orientation="vertical"
        aria-label="Resize panels"
        aria-valuemin={MIN_PERCENT}
        aria-valuemax={MAX_PERCENT}
        aria-valuenow={Math.round(leftPercent)}
        tabIndex={0}
        onKeyDown={onKeyDown}
        onPointerDown={(event) => event.currentTarget.setPointerCapture(event.pointerId)}
        onPointerMove={(event) => {
          if (event.currentTarget.hasPointerCapture(event.pointerId)) resizeTo(event.clientX);
        }}
        className="group border-border bg-muted flex w-2 shrink-0 cursor-col-resize touch-none items-center justify-center border-x hover:bg-blue-100"
      >
        <span className="group-hover:bg-primary h-10 w-0.5 rounded bg-slate-400" />
      </div>
      <section aria-label="Questions" className="min-w-0 flex-1 overflow-y-auto">
        {right}
      </section>
    </div>
  );
}
