'use client';

import { useEffect, useRef } from 'react';

import { Button } from '@/components/ui/button';

interface SubmitDialogProps {
  open: boolean;
  answeredCount: number;
  totalCount: number;
  flaggedCount: number;
  pending: boolean;
  error: string | null;
  onCancel(): void;
  onConfirm(): void;
}

/** Confirmation before final submission, built on the native modal <dialog>. */
export function SubmitDialog({
  open,
  answeredCount,
  totalCount,
  flaggedCount,
  pending,
  error,
  onCancel,
  onConfirm,
}: SubmitDialogProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (open && !dialog.open) dialog.showModal();
    if (!open && dialog.open) dialog.close();
  }, [open]);

  const unanswered = totalCount - answeredCount;

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby="submit-dialog-title"
      onCancel={(event) => {
        event.preventDefault();
        if (!pending) onCancel();
      }}
      className="border-border m-auto w-full max-w-md rounded-xl border p-6 shadow-xl backdrop:bg-slate-900/50"
    >
      <h2 id="submit-dialog-title" className="text-lg font-semibold">
        Submit your answers?
      </h2>
      <p className="text-muted-foreground mt-2 text-sm">
        You have answered {answeredCount} of {totalCount} questions.
        {unanswered > 0 && ` ${unanswered} ${unanswered === 1 ? 'is' : 'are'} still blank.`}
        {flaggedCount > 0 &&
          ` ${flaggedCount} ${flaggedCount === 1 ? 'is' : 'are'} flagged for review.`}
      </p>
      <p className="text-muted-foreground mt-2 text-sm">
        You cannot change your answers after submitting.
      </p>
      {error && (
        <p role="alert" className="text-danger mt-3 text-sm">
          {error}
        </p>
      )}
      <div className="mt-6 flex justify-end gap-2">
        <Button variant="secondary" onClick={onCancel} disabled={pending}>
          Keep working
        </Button>
        <Button onClick={onConfirm} disabled={pending}>
          {pending ? 'Submitting…' : 'Submit answers'}
        </Button>
      </div>
    </dialog>
  );
}
