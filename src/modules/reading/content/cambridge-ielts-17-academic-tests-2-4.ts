import type { ReadingTestContent } from '../domain/content-schema';

import { cambridgeTestsText } from './cambridge-ielts-17-tests-2-4-data';

const titles = {
  2: [
    'The Dead Sea Scrolls',
    'A second attempt at domesticating the tomato',
    'Insight or evolution?',
  ],
  3: [
    'The thylacine',
    'Palm oil',
    'Building the Skyline: The Birth and Growth of Manhattan’s Skyscrapers',
  ],
  4: [
    'Bats to the rescue',
    'Does education fuel economic growth?',
    'Timur Gareyev – blindfold chess champion',
  ],
} as const;

const keys: Record<number, string[][]> = {
  2: [
    [
      'rock',
      'cave',
      'clay',
      'Essenes',
      'Hebrew',
      'NOT GIVEN',
      'FALSE',
      'TRUE',
      'TRUE',
      'FALSE',
      'FALSE',
      'TRUE',
      'NOT GIVEN',
    ],
    ['C', 'B', 'E', 'A', 'C', 'B', 'D', 'A', 'C', 'A', 'flavour|flavor', 'size', 'salt'],
    ['D', 'A', 'A', 'C', 'A', 'NO', 'NOT GIVEN', 'YES', 'NO', 'NOT GIVEN', 'F', 'D', 'E', 'B'],
  ],
  3: [
    [
      'carnivorous',
      'scent',
      'pouch',
      'fossil',
      'habitat',
      'TRUE',
      'FALSE',
      'NOT GIVEN',
      'FALSE',
      'NOT GIVEN',
      'FALSE',
      'TRUE',
      'NOT GIVEN',
    ],
    [
      'F',
      'G',
      'A',
      'H',
      'B',
      'E',
      'C',
      'B|C',
      'B|C',
      'solid',
      'Sumatran orangutan|Sumatran orang-utan',
      'carbon stocks',
      'biodiversity',
    ],
    ['D', 'B', 'C', 'D', 'C', 'NO', 'YES', 'NOT GIVEN', 'NO', 'H', 'D', 'I', 'B', 'F'],
  ],
  4: [
    [
      'FALSE',
      'FALSE',
      'NOT GIVEN',
      'TRUE',
      'NOT GIVEN',
      'TRUE',
      'droppings',
      'coffee',
      'mosquitoes',
      'protein',
      'unclean',
      'culture',
      'houses',
    ],
    ['E', 'A', 'D', 'F', 'C', 'descendants', 'sermon', 'fine', 'competition', 'B', 'E', 'B', 'D'],
    [
      'D',
      'E',
      'F',
      'B',
      'H',
      'E',
      'FALSE',
      'NOT GIVEN',
      'NOT GIVEN',
      'TRUE',
      'memory',
      'numbers',
      'communication',
      'visual',
    ],
  ],
};

const qRanges = [
  [1, 13],
  [14, 26],
  [27, 40],
] as const;
const passageQuestionTitles = [
  'Reading Passage 1 questions',
  'Reading Passage 2 questions',
  'Reading Passage 3 questions',
];
const answerNote = 'Cambridge IELTS 17 Academic answer key.';

function makeContent(test: 2 | 3 | 4): ReadingTestContent {
  const source = cambridgeTestsText[test];
  return {
    passages: source.passages.map((text, index) => {
      const [first, last] = qRanges[index]!;
      const questions = Array.from({ length: last - first + 1 }, (_, offset) => {
        const number = first + offset;
        const accepted = (keys[test]?.[index]?.[offset] ?? '').split('|');
        return { number, answers: accepted, explanation: answerNote };
      });
      return {
        title: titles[test][index]!,
        paragraphs: [{ text: cleanPassage(text) }],
        questionGroups: [
          {
            type: 'summary-completion' as const,
            instructions: `${passageQuestionTitles[index]}\n\n${cleanQuestionText(source.questions[index]!)}`,
            title: `Questions ${first}–${last}`,
            wordLimit: { maxWords: 5, allowNumber: true },
            summary: questions.map(({ number }) => ({ gap: number })),
            questions,
          },
        ],
      };
    }),
  };
}

function cleanPassage(text: string): string {
  return text
    .replace(/^READING PASSAGE [123]\s*/i, '')
    .replace(/Passage [123] below\.\s*/i, '')
    .replace(/\n{3,}/g, '\n\n')
    .replace(/\n(?=\w)/g, ' ')
    .replace(/\s+([,.;:!?])/g, '$1')
    .replace(/\s+/g, ' ')
    .trim();
}

function cleanQuestionText(text: string): string {
  return text
    .replace(/\n\s*\d{1,3}\s*(?:p\.\s*\d+)?\s*$/gm, '')
    .replace(/\n-» o\s*/g, '\n')
    .replace(/\n{3,}/g, '\n\n')
    .trim();
}

export const cambridgeIelts17AcademicTest2 = makeContent(2);
export const cambridgeIelts17AcademicTest3 = makeContent(3);
export const cambridgeIelts17AcademicTest4 = makeContent(4);
