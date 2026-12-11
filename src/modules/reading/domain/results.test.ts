import { miniTest } from '../../../../test/fixtures';

import { gradeAttempt, type CandidateResponse } from './results';

const responses = (entries: Record<number, string>, flagged: number[] = []) =>
  new Map<number, CandidateResponse>(
    Object.entries(entries).map(([n, value]) => [
      Number(n),
      { value, flagged: flagged.includes(Number(n)) },
    ]),
  );

describe('gradeAttempt', () => {
  it('scores every question and summarises by passage and type', () => {
    const result = gradeAttempt(
      miniTest,
      [0, 1],
      responses({ 1: 'TRUE', 2: 'FALSE', 3: 'B', 5: 'ice core', 6: 'A' }, [2]),
    );

    expect(result.rawScore).toBe(4);
    expect(result.maxScore).toBe(8);
    expect(result.byPassage).toEqual([
      { passageIndex: 0, title: 'Passage One', correct: 2, total: 4 },
      { passageIndex: 1, title: 'Passage Two', correct: 2, total: 4 },
    ]);
    expect(result.byType).toContainEqual({ type: 'true-false-not-given', correct: 1, total: 2 });
    expect(result.questions.find((q) => q.number === 2)).toMatchObject({
      flagged: true,
      correct: false,
      response: 'FALSE',
      acceptedAnswers: ['NOT GIVEN'],
      explanation: 'E2',
      prompt: 'S2',
    });
  });

  it('shows the text of chosen options in the review', () => {
    const result = gradeAttempt(miniTest, [0, 1], responses({ 3: 'a', 4: 'ii', 6: 'B' }));
    const byNumber = (n: number) => result.questions.find((q) => q.number === n)!;

    expect(byNumber(3)).toMatchObject({ response: 'A — first', acceptedAnswers: ['B — second'] });
    expect(byNumber(4)).toMatchObject({
      response: 'ii — Heading two',
      prompt: 'Heading for paragraph A',
    });
    expect(byNumber(6)).toMatchObject({
      response: 'B — guilt',
      acceptedAnswers: ['A — awareness'],
    });
    expect(byNumber(5)).toMatchObject({ response: '', prompt: 'Before ______ after.' });
  });

  it('only includes the selected passages', () => {
    const result = gradeAttempt(miniTest, [1], responses({ 1: 'TRUE', 8: 'NO' }));
    expect(result.maxScore).toBe(4);
    expect(result.rawScore).toBe(1);
    expect(result.questions.every((q) => q.passageIndex === 1)).toBe(true);
  });
});
