import type { AnswerEntry } from '../../api-contract';

import { AnswerSaver, type AnswerSaverOptions, type SaveStatus } from './answer-saver';

class LockedError extends Error {}

function createSaver(overrides: Partial<AnswerSaverOptions> = {}, restored = {}) {
  const sent: AnswerEntry[][] = [];
  const statuses: SaveStatus[] = [];
  const persisted: unknown[] = [];
  const options: AnswerSaverOptions = {
    send: vi.fn(async (entries: AnswerEntry[]) => {
      sent.push(entries);
    }),
    sendOnUnload: vi.fn(),
    persist: (pending) => persisted.push(structuredClone(pending)),
    onStatusChange: (status) => statuses.push(status),
    isLockedError: (error) => error instanceof LockedError,
    debounceMs: 100,
    retryMinMs: 1_000,
    retryMaxMs: 4_000,
    ...overrides,
  };
  return { saver: new AnswerSaver(options, restored), options, sent, statuses, persisted };
}

describe('AnswerSaver', () => {
  beforeEach(() => vi.useFakeTimers());
  afterEach(() => vi.useRealTimers());

  it('debounces changes into a single request', async () => {
    const { saver, sent, statuses } = createSaver();
    saver.queue(1, { value: 'T', flagged: false });
    saver.queue(1, { value: 'TRUE', flagged: false });
    saver.queue(2, { value: 'B', flagged: true });

    await vi.advanceTimersByTimeAsync(100);

    expect(sent).toEqual([
      [
        { questionNumber: 1, value: 'TRUE', flagged: false },
        { questionNumber: 2, value: 'B', flagged: true },
      ],
    ]);
    expect(statuses).toEqual(['saving', 'saved']);
    expect(saver.hasPending).toBe(false);
  });

  it('persists unconfirmed answers locally until the server confirms them', async () => {
    const { saver, persisted } = createSaver();
    saver.queue(1, { value: 'A', flagged: false });
    expect(persisted.at(-1)).toEqual({ 1: { value: 'A', flagged: false } });

    await saver.flush();

    expect(persisted.at(-1)).toEqual({});
  });

  it('retries failed saves with back-off', async () => {
    const send = vi
      .fn<AnswerSaverOptions['send']>()
      .mockRejectedValueOnce(new Error('offline'))
      .mockRejectedValueOnce(new Error('offline'))
      .mockResolvedValue(undefined);
    const { saver, statuses } = createSaver({ send });
    saver.queue(1, { value: 'A', flagged: false });

    await vi.advanceTimersByTimeAsync(100);
    expect(statuses.at(-1)).toBe('retrying');
    await vi.advanceTimersByTimeAsync(1_000);
    expect(send).toHaveBeenCalledTimes(2);
    await vi.advanceTimersByTimeAsync(2_000);

    expect(send).toHaveBeenCalledTimes(3);
    expect(statuses.at(-1)).toBe('saved');
    expect(saver.hasPending).toBe(false);
  });

  it('sends changes made while a request is in flight', async () => {
    let release!: () => void;
    const send = vi
      .fn<AnswerSaverOptions['send']>()
      .mockImplementationOnce(() => new Promise<void>((resolve) => (release = resolve)))
      .mockResolvedValue(undefined);
    const { saver } = createSaver({ send });

    saver.queue(1, { value: 'A', flagged: false });
    const flushing = saver.flush();
    saver.queue(1, { value: 'B', flagged: false });
    release();

    await expect(flushing).resolves.toBe(true);
    expect(send).toHaveBeenLastCalledWith([{ questionNumber: 1, value: 'B', flagged: false }]);
    expect(saver.hasPending).toBe(false);
  });

  it('stops saving once the attempt is locked', async () => {
    const send = vi.fn<AnswerSaverOptions['send']>().mockRejectedValue(new LockedError());
    const { saver, statuses } = createSaver({ send });
    saver.queue(1, { value: 'A', flagged: false });

    await expect(saver.flush()).resolves.toBe(false);
    saver.queue(2, { value: 'B', flagged: false });
    await vi.advanceTimersByTimeAsync(10_000);

    expect(statuses.at(-1)).toBe('locked');
    expect(send).toHaveBeenCalledOnce();
  });

  it('starts from restored answers and hands them over on unload', () => {
    const { saver, options } = createSaver({}, { 4: { value: 'x', flagged: false } });
    expect(saver.hasPending).toBe(true);

    saver.flushOnUnload();

    expect(options.sendOnUnload).toHaveBeenCalledWith([
      { questionNumber: 4, value: 'x', flagged: false },
    ]);
  });

  it('resolves immediately when there is nothing to save', async () => {
    const { saver, options } = createSaver();
    await expect(saver.flush()).resolves.toBe(true);
    expect(options.send).not.toHaveBeenCalled();
  });
});
