import type { ReadingTestContent } from '@/modules/reading/domain/content-schema';

/** A small two-passage test covering every question type, for fast unit tests. */
export const miniTest: ReadingTestContent = {
  passages: [
    {
      title: 'Passage One',
      paragraphs: [
        { label: 'A', text: 'Alpha paragraph.' },
        { label: 'B', text: 'Beta paragraph.' },
      ],
      questionGroups: [
        {
          type: 'true-false-not-given',
          instructions: 'TFNG',
          questions: [
            { number: 1, statement: 'S1', answer: 'TRUE', explanation: 'E1' },
            { number: 2, statement: 'S2', answer: 'NOT GIVEN', explanation: 'E2' },
          ],
        },
        {
          type: 'multiple-choice',
          instructions: 'MC',
          questions: [
            {
              number: 3,
              prompt: 'P3',
              options: [
                { key: 'A', text: 'first' },
                { key: 'B', text: 'second' },
              ],
              answer: 'B',
              explanation: 'E3',
            },
          ],
        },
        {
          type: 'matching-headings',
          instructions: 'MH',
          headings: [
            { key: 'i', text: 'Heading one' },
            { key: 'ii', text: 'Heading two' },
          ],
          questions: [{ number: 4, paragraph: 'A', answer: 'ii', explanation: 'E4' }],
        },
      ],
    },
    {
      title: 'Passage Two',
      paragraphs: [{ text: 'Gamma paragraph.' }],
      questionGroups: [
        {
          type: 'sentence-completion',
          instructions: 'SC',
          wordLimit: { maxWords: 2, allowNumber: true },
          questions: [
            {
              number: 5,
              before: 'Before',
              after: 'after.',
              answers: ['ice core', 'ice cores'],
              explanation: 'E5',
            },
          ],
        },
        {
          type: 'summary-completion',
          instructions: 'SUM',
          wordBank: [
            { key: 'A', text: 'awareness' },
            { key: 'B', text: 'guilt' },
          ],
          summary: ['Use it with ', { gap: 6 }, '.'],
          questions: [{ number: 6, answers: ['A'], explanation: 'E6' }],
        },
        {
          type: 'matching-information',
          instructions: 'MI',
          options: ['A', 'B'],
          questions: [{ number: 7, statement: 'S7', answer: 'B', explanation: 'E7' }],
        },
        {
          type: 'yes-no-not-given',
          instructions: 'YNNG',
          questions: [{ number: 8, statement: 'S8', answer: 'NO', explanation: 'E8' }],
        },
      ],
    },
  ],
};
