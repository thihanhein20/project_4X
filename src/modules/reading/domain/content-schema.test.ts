import { miniTest } from '../../../../test/fixtures';
import { SAMPLE_READING_TESTS } from '../content';

import { readingTestContentSchema, type ReadingTestContent } from './content-schema';
import { toPublicContent } from './public-content';
import { buildQuestionCatalog } from './question-catalog';

const clone = (content: ReadingTestContent): ReadingTestContent => structuredClone(content);

describe('sample tests', () => {
  it.each(SAMPLE_READING_TESTS.map((t) => [t.slug, t.content] as const))(
    '%s is valid and has 40 questions over 3 passages',
    (_slug, content) => {
      const parsed = readingTestContentSchema.parse(content);
      expect(parsed.passages).toHaveLength(3);
      expect(buildQuestionCatalog(parsed)).toHaveLength(40);
    },
  );
});

describe('readingTestContentSchema', () => {
  it('accepts the fixture', () => {
    expect(readingTestContentSchema.safeParse(miniTest).success).toBe(true);
  });

  it('rejects non-consecutive question numbers', () => {
    const content = clone(miniTest);
    content.passages[1]!.questionGroups[0]!.questions[0]!.number = 9;
    expect(readingTestContentSchema.safeParse(content).success).toBe(false);
  });

  it('rejects a multiple-choice answer that is not an option', () => {
    const content = clone(miniTest);
    const group = content.passages[0]!.questionGroups[1]!;
    if (group.type !== 'multiple-choice') throw new Error('fixture changed');
    group.questions[0]!.answer = 'Z';
    expect(readingTestContentSchema.safeParse(content).success).toBe(false);
  });

  it('rejects a summary whose gaps do not match its questions', () => {
    const content = clone(miniTest);
    const group = content.passages[1]!.questionGroups[1]!;
    if (group.type !== 'summary-completion') throw new Error('fixture changed');
    group.summary = ['No gaps here.'];
    expect(readingTestContentSchema.safeParse(content).success).toBe(false);
  });

  it('rejects a heading answer that is not in the list', () => {
    const content = clone(miniTest);
    const group = content.passages[0]!.questionGroups[2]!;
    if (group.type !== 'matching-headings') throw new Error('fixture changed');
    group.questions[0]!.answer = 'ix';
    expect(readingTestContentSchema.safeParse(content).success).toBe(false);
  });
});

describe('toPublicContent', () => {
  it('removes every answer and explanation', () => {
    const serialised = JSON.stringify(toPublicContent(SAMPLE_READING_TESTS[0]!.content));
    expect(serialised).not.toMatch(/"answers?"\s*:/);
    expect(serialised).not.toMatch(/"explanation"\s*:/);
  });

  it('keeps what the candidate needs to answer', () => {
    const publicContent = toPublicContent(miniTest);
    const firstGroup = publicContent.passages[0]!.questionGroups[0]!;
    expect(firstGroup).toEqual({
      type: 'true-false-not-given',
      instructions: 'TFNG',
      questions: [
        { number: 1, statement: 'S1' },
        { number: 2, statement: 'S2' },
      ],
    });
    expect(publicContent.passages[1]!.questionGroups[1]).toMatchObject({
      wordBank: [
        { key: 'A', text: 'awareness' },
        { key: 'B', text: 'guilt' },
      ],
      summary: ['Use it with ', { gap: 6 }, '.'],
    });
  });
});
