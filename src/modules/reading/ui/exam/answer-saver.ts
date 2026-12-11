import type { AnswerEntry } from '../../api-contract';

import { toEntries, withoutAcknowledged, type AnswerMap, type AnswerState } from './answer-sync';

export type SaveStatus = 'idle' | 'saving' | 'saved' | 'retrying' | 'locked';

export interface AnswerSaverOptions {
  /** Sends answers to the server. Rejects on failure. */
  send(entries: AnswerEntry[]): Promise<void>;
  /** Best-effort send while the page unloads. */
  sendOnUnload(entries: AnswerEntry[]): void;
  /** Stores unconfirmed answers locally so they survive a refresh. */
  persist(pending: AnswerMap): void;
  onStatusChange(status: SaveStatus): void;
  /** True when the server refuses because the attempt is already submitted. */
  isLockedError(error: unknown): boolean;
  debounceMs?: number;
  retryMinMs?: number;
  retryMaxMs?: number;
}

/**
 * Batches answer changes and saves them in the background.
 *
 * - Changes are debounced, then sent together; only one request is in flight at a time.
 * - Unconfirmed changes are persisted locally until the server acknowledges them.
 * - Failures are retried with exponential back-off; a "locked" attempt stops all saving.
 */
export class AnswerSaver {
  private pending: Record<number, AnswerState>;
  private inFlight: Promise<boolean> | null = null;
  private timer: ReturnType<typeof setTimeout> | null = null;
  private retryDelay: number;
  private locked = false;

  private readonly debounceMs: number;
  private readonly retryMinMs: number;
  private readonly retryMaxMs: number;

  constructor(
    private readonly options: AnswerSaverOptions,
    restoredPending: AnswerMap = {},
  ) {
    this.pending = { ...restoredPending };
    this.debounceMs = options.debounceMs ?? 800;
    this.retryMinMs = options.retryMinMs ?? 2_000;
    this.retryMaxMs = options.retryMaxMs ?? 30_000;
    this.retryDelay = this.retryMinMs;
  }

  get hasPending(): boolean {
    return Object.keys(this.pending).length > 0;
  }

  /** Records a change and schedules a save. */
  queue(questionNumber: number, state: AnswerState): void {
    if (this.locked) return;
    this.pending[questionNumber] = state;
    this.options.persist(this.pending);
    this.schedule(this.debounceMs);
  }

  /** Saves everything pending now. Resolves true once the server holds every change. */
  async flush(): Promise<boolean> {
    this.clearTimer();
    while (this.inFlight) await this.inFlight;
    if (this.locked) return false;
    if (!this.hasPending) return true;

    this.inFlight = this.sendBatch({ ...this.pending });
    const saved = await this.inFlight;
    // Answers changed while the request was in flight still need saving.
    if (saved && this.hasPending) return this.flush();
    return saved;
  }

  /** Called from `pagehide`: hands any unsaved answers to a request that outlives the page. */
  flushOnUnload(): void {
    if (this.hasPending && !this.locked) this.options.sendOnUnload(toEntries(this.pending));
  }

  dispose(): void {
    this.clearTimer();
  }

  private async sendBatch(batch: AnswerMap): Promise<boolean> {
    this.options.onStatusChange('saving');
    try {
      await this.options.send(toEntries(batch));
      this.pending = withoutAcknowledged(this.pending, batch);
      this.options.persist(this.pending);
      this.retryDelay = this.retryMinMs;
      if (!this.hasPending) this.options.onStatusChange('saved');
      return true;
    } catch (error) {
      if (this.options.isLockedError(error)) {
        this.locked = true;
        this.options.onStatusChange('locked');
      } else {
        this.options.onStatusChange('retrying');
        this.schedule(this.retryDelay);
        this.retryDelay = Math.min(this.retryDelay * 2, this.retryMaxMs);
      }
      return false;
    } finally {
      this.inFlight = null;
    }
  }

  private schedule(delayMs: number): void {
    this.clearTimer();
    this.timer = setTimeout(() => {
      this.timer = null;
      void this.flush();
    }, delayMs);
  }

  private clearTimer(): void {
    if (this.timer !== null) clearTimeout(this.timer);
    this.timer = null;
  }
}
