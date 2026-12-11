'use client';

import { useCallback, useEffect, useRef, useState } from 'react';

import { apiRequest, ApiError } from '@/lib/api-client';

import type { AnswerEntry } from '../../api-contract';

import { AnswerSaver, type SaveStatus } from './answer-saver';
import {
  EMPTY_ANSWER,
  pendingStorageKey,
  readStoredJson,
  removeStored,
  toAnswerMap,
  writeStoredJson,
  type AnswerMap,
  type AnswerState,
} from './answer-sync';

export interface AnswerStore {
  answers: AnswerMap;
  status: SaveStatus;
  setValue(questionNumber: number, value: string): void;
  toggleFlag(questionNumber: number): void;
  flush(): Promise<boolean>;
}

/**
 * Candidate answers with background autosave. Must run in the browser only: it restores
 * unconfirmed answers from local storage during initialisation.
 */
export function useAnswerStore(
  attemptId: string,
  initialAnswers: readonly AnswerEntry[],
): AnswerStore {
  const storageKey = pendingStorageKey(attemptId);
  const [restored] = useState(() => readStoredJson<Record<number, AnswerState>>(storageKey, {}));
  const [answers, setAnswers] = useState<AnswerMap>(() => ({
    ...toAnswerMap(initialAnswers),
    ...restored,
  }));
  const answersRef = useRef(answers);
  const [status, setStatus] = useState<SaveStatus>('idle');

  const [saver] = useState(
    () =>
      new AnswerSaver(
        {
          send: async (entries) => {
            await apiRequest(`/api/reading/attempts/${attemptId}/answers`, {
              method: 'PUT',
              body: { answers: entries },
            });
          },
          sendOnUnload: (entries) => {
            void apiRequest(`/api/reading/attempts/${attemptId}/answers`, {
              method: 'PUT',
              body: { answers: entries },
              keepalive: true,
            }).catch(() => undefined);
          },
          persist: (pending) =>
            Object.keys(pending).length > 0
              ? writeStoredJson(storageKey, pending)
              : removeStored(storageKey),
          onStatusChange: setStatus,
          isLockedError: (error) => error instanceof ApiError && error.status === 409,
        },
        restored,
      ),
  );

  useEffect(() => {
    // Answers restored from a previous page load are sent straight away.
    if (saver.hasPending) void saver.flush();
    const onPageHide = () => saver.flushOnUnload();
    window.addEventListener('pagehide', onPageHide);
    return () => {
      window.removeEventListener('pagehide', onPageHide);
      saver.dispose();
    };
  }, [saver]);

  const update = useCallback(
    (questionNumber: number, change: (current: AnswerState) => AnswerState) => {
      const next = change(answersRef.current[questionNumber] ?? EMPTY_ANSWER);
      answersRef.current = { ...answersRef.current, [questionNumber]: next };
      setAnswers(answersRef.current);
      saver.queue(questionNumber, next);
    },
    [saver],
  );

  const setValue = useCallback(
    (questionNumber: number, value: string) => update(questionNumber, (s) => ({ ...s, value })),
    [update],
  );
  const toggleFlag = useCallback(
    (questionNumber: number) => update(questionNumber, (s) => ({ ...s, flagged: !s.flagged })),
    [update],
  );
  const flush = useCallback(() => saver.flush(), [saver]);

  return { answers, status, setValue, toggleFlag, flush };
}
