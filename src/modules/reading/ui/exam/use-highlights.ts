'use client';

import { useCallback, useEffect, useState } from 'react';

import { highlightStorageKey, readStoredJson, writeStoredJson } from './answer-sync';
import { addHighlight, removeHighlightAt, type HighlightRange } from './highlights';

type HighlightsByPassage = Record<number, HighlightRange[]>;

const NO_HIGHLIGHTS: readonly HighlightRange[] = [];

/** Passage highlights, kept in local storage for the attempt. Browser only. */
export function useHighlights(attemptId: string) {
  const storageKey = highlightStorageKey(attemptId);
  const [highlights, setHighlights] = useState<HighlightsByPassage>(() =>
    readStoredJson<HighlightsByPassage>(storageKey, {}),
  );

  useEffect(() => writeStoredJson(storageKey, highlights), [storageKey, highlights]);

  const highlightsFor = useCallback(
    (passageIndex: number) => highlights[passageIndex] ?? NO_HIGHLIGHTS,
    [highlights],
  );

  const add = useCallback((passageIndex: number, ranges: readonly HighlightRange[]) => {
    setHighlights((current) => ({
      ...current,
      [passageIndex]: ranges.reduce(addHighlight, current[passageIndex] ?? []),
    }));
  }, []);

  const removeAt = useCallback((passageIndex: number, paragraph: number, offset: number) => {
    setHighlights((current) => ({
      ...current,
      [passageIndex]: removeHighlightAt(current[passageIndex] ?? [], paragraph, offset),
    }));
  }, []);

  return { highlightsFor, add, removeAt };
}
