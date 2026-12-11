import { miniTest } from '../../../../test/fixtures';

import { acceptedAnswersFor, isCorrectResponse } from './grading';
import { buildQuestionCatalog } from './question-catalog';

const entry = (number: number) => {
  const found = buildQuestionCatalog(miniTest).find((e) => e.number === number);
  if (!found) throw new Error(`No question ${number}`);
  return found;
};
const grade = (number: number, response: string) => {
  const { group, question } = entry(number);
  return isCorrectResponse(group, question, response);
};

describe('isCorrectResponse', () => {
  it('marks blank answers as incorrect', () => {
    expect(grade(1, '')).toBe(false);
    expect(grade(5, '   ')).toBe(false);
  });

  it('marks choice answers case-insensitively', () => {
    expect(grade(1, 'true')).toBe(true);
    expect(grade(1, 'FALSE')).toBe(false);
    expect(grade(2, 'Not Given')).toBe(true);
    expect(grade(3, 'b')).toBe(true);
    expect(grade(4, 'II')).toBe(true);
    expect(grade(4, 'i')).toBe(false);
    expect(grade(7, 'B')).toBe(true);
    expect(grade(8, 'no')).toBe(true);
  });

  it('accepts any listed alternative for completion questions', () => {
    expect(grade(5, 'Ice core')).toBe(true);
    expect(grade(5, 'ice cores.')).toBe(true);
    expect(grade(5, 'ice')).toBe(false);
  });

  it('rejects answers that break the word limit even if they contain the answer', () => {
    expect(grade(5, 'the ice core')).toBe(false);
  });

  it('marks word-bank summaries by letter', () => {
    expect(grade(6, 'a')).toBe(true);
    expect(grade(6, 'awareness')).toBe(false);
  });
});

describe('acceptedAnswersFor', () => {
  it('lists every accepted answer', () => {
    expect(acceptedAnswersFor(entry(5).question)).toEqual(['ice core', 'ice cores']);
    expect(acceptedAnswersFor(entry(3).question)).toEqual(['B']);
  });
});
