import type { AnswerEntry } from '../../api-contract';

export interface AnswerState {
  value: string;
  flagged: boolean;
}

export type AnswerMap = Readonly<Record<number, AnswerState>>;

export const EMPTY_ANSWER: AnswerState = { value: '', flagged: false };

export function toAnswerMap(entries: readonly AnswerEntry[]): Record<number, AnswerState> {
  return Object.fromEntries(
    entries.map((e) => [e.questionNumber, { value: e.value, flagged: e.flagged }]),
  );
}

export function toEntries(map: AnswerMap): AnswerEntry[] {
  return Object.entries(map).map(([number, state]) => ({
    questionNumber: Number(number),
    value: state.value,
    flagged: state.flagged,
  }));
}

/**
 * Removes the entries the server has acknowledged, unless they changed again while the
 * request was in flight (those still need saving).
 */
export function withoutAcknowledged(
  pending: AnswerMap,
  sent: AnswerMap,
): Record<number, AnswerState> {
  const remaining: Record<number, AnswerState> = {};
  for (const [key, state] of Object.entries(pending)) {
    const number = Number(key);
    const acknowledged = sent[number];
    const unchanged =
      acknowledged !== undefined &&
      acknowledged.value === state.value &&
      acknowledged.flagged === state.flagged;
    if (!unchanged) remaining[number] = state;
  }
  return remaining;
}

export function isAnswered(state: AnswerState | undefined): boolean {
  return state !== undefined && state.value.trim() !== '';
}

/** Storage key for answers not yet confirmed by the server, so a refresh never loses them. */
export const pendingStorageKey = (attemptId: string) => `ix:reading:${attemptId}:pending`;
export const highlightStorageKey = (attemptId: string) => `ix:reading:${attemptId}:highlights`;

export function readStoredJson<T>(key: string, fallback: T): T {
  try {
    const raw = window.localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

export function writeStoredJson(key: string, value: unknown): void {
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Storage may be full or disabled; the server remains the source of truth.
  }
}

export function removeStored(key: string): void {
  try {
    window.localStorage.removeItem(key);
  } catch {
    // Ignore: see writeStoredJson.
  }
}
