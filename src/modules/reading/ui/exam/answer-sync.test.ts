import { isAnswered, toAnswerMap, toEntries, withoutAcknowledged } from './answer-sync';

describe('answer map conversion', () => {
  it('round-trips entries', () => {
    const entries = [
      { questionNumber: 1, value: 'TRUE', flagged: false },
      { questionNumber: 7, value: '', flagged: true },
    ];
    expect(toEntries(toAnswerMap(entries))).toEqual(entries);
  });
});

describe('withoutAcknowledged', () => {
  it('drops acknowledged entries but keeps ones that changed in flight', () => {
    const sent = { 1: { value: 'a', flagged: false }, 2: { value: 'b', flagged: false } };
    const pending = {
      1: { value: 'a', flagged: false },
      2: { value: 'b', flagged: true },
      3: { value: 'c', flagged: false },
    };
    expect(withoutAcknowledged(pending, sent)).toEqual({
      2: { value: 'b', flagged: true },
      3: { value: 'c', flagged: false },
    });
  });
});

describe('isAnswered', () => {
  it('treats blank values as unanswered', () => {
    expect(isAnswered(undefined)).toBe(false);
    expect(isAnswered({ value: '  ', flagged: true })).toBe(false);
    expect(isAnswered({ value: 'x', flagged: false })).toBe(true);
  });
});
