import type { ReadingTestContent } from '../domain/content-schema';

import {
  passage1Paragraphs,
  passage2Paragraphs,
  passage3Paragraphs,
} from './cambridge-ielts-17-test-1-passages';

const explanation = 'Answer taken from the Cambridge IELTS 17 Academic Test 1 answer key.';
const note = 'Complete the notes. Choose ONE WORD ONLY from the passage for each answer.';

/** Cambridge IELTS 17 Academic, Test 1: all three Reading passages and all 40 questions. */
export const cambridgeIelts17AcademicTest1: ReadingTestContent = {
  passages: [
    {
      title: 'The development of the London underground railway',
      paragraphs: passage1Paragraphs.map((text) => ({ text })),
      questionGroups: [
        {
          type: 'sentence-completion',
          instructions: note,
          wordLimit: { maxWords: 1, allowNumber: false },
          questions: [
            {
              number: 1,
              before: 'The ',
              after: ' of London increased rapidly between 1800 and 1850.',
              answers: ['population'],
              explanation,
            },
            {
              number: 2,
              before: 'Pearson wanted to move workers to newly built ',
              after: '.',
              answers: ['suburbs'],
              explanation,
            },
            {
              number: 3,
              before: 'Some ',
              after: ' supported Pearson’s idea.',
              answers: ['businessmen'],
              explanation,
            },
            {
              number: 4,
              before: 'The company initially had difficulty raising ',
              after: ' for the project.',
              answers: ['funding'],
              explanation,
            },
            {
              number: 5,
              before: 'Critical articles about the project appeared in the ',
              after: '.',
              answers: ['press'],
              explanation,
            },
            {
              number: 6,
              before: 'After construction, a layer of ',
              after: ' was laid over the brick tunnel.',
              answers: ['soil'],
              explanation,
            },
          ],
        },
        {
          type: 'true-false-not-given',
          instructions:
            'Do the following statements agree with the information in Reading Passage 1? Choose TRUE, FALSE or NOT GIVEN.',
          questions: [
            {
              number: 7,
              statement:
                'Other countries had built underground railways before the Metropolitan line opened.',
              answer: 'FALSE',
              explanation,
            },
            {
              number: 8,
              statement:
                'More people than predicted travelled on the Metropolitan line on the first day.',
              answer: 'NOT GIVEN',
              explanation,
            },
            {
              number: 9,
              statement:
                'The use of ventilation shafts failed to prevent pollution in the tunnels.',
              answer: 'TRUE',
              explanation,
            },
            {
              number: 10,
              statement:
                'A different approach from the cut-and-cover technique was required in London’s central area.',
              answer: 'TRUE',
              explanation,
            },
            {
              number: 11,
              statement: 'The windows on City & South London trains were at eye level.',
              answer: 'FALSE',
              explanation,
            },
            {
              number: 12,
              statement: 'The City & South London Railway was a financial success.',
              answer: 'FALSE',
              explanation,
            },
            {
              number: 13,
              statement: 'Trains on the Tuppenny Tube nearly always ran on time.',
              answer: 'NOT GIVEN',
              explanation,
            },
          ],
        },
      ],
    },
    {
      title: 'Stadiums: past, present and future',
      paragraphs: passage2Paragraphs.map((paragraph) => ({ ...paragraph })),
      questionGroups: [
        {
          type: 'matching-information',
          instructions:
            'Which section contains the following information? Choose A–G. You may use any letter more than once.',
          options: ['A', 'B', 'C', 'D', 'E', 'F', 'G'],
          questions: [
            {
              number: 14,
              statement: 'Negative attitudes towards stadium building projects.',
              answer: 'A',
              explanation,
            },
            {
              number: 15,
              statement: 'Figures showing the environmental benefits of a stadium.',
              answer: 'F',
              explanation,
            },
            {
              number: 16,
              statement: 'Examples of facilities available at some new stadiums.',
              answer: 'E',
              explanation,
            },
            {
              number: 17,
              statement: 'Disadvantages of stadiums built during a particular era.',
              answer: 'D',
              explanation,
            },
          ],
        },
        {
          type: 'summary-completion',
          instructions:
            'Complete the summary. Choose ONE WORD ONLY from the passage for each answer.',
          title: 'Roman amphitheatres',
          wordLimit: { maxWords: 1, allowNumber: false },
          summary: [
            'The amphitheatre of Arles became a ',
            { gap: 18 },
            ', then a residential area, and later an arena for ',
            { gap: 19 },
            '. Verona is now famous for ',
            { gap: 20 },
            '. Lucca’s amphitheatre was used to store ',
            { gap: 21 },
            ' and is now a market square with ',
            { gap: 22 },
            ' and homes.',
          ],
          questions: [
            { number: 18, answers: ['fortress'], explanation },
            { number: 19, answers: ['bullfights'], explanation },
            { number: 20, answers: ['opera'], explanation },
            { number: 21, answers: ['salt'], explanation },
            { number: 22, answers: ['shops'], explanation },
          ],
        },
        {
          type: 'multiple-choice',
          instructions: 'Choose TWO letters, A–E. Select one answer for each numbered item.',
          questions: [
            {
              number: 23,
              prompt: 'Which negative feature of twentieth-century stadiums is mentioned?',
              options: [
                { key: 'A', text: 'They are less imaginatively designed.' },
                { key: 'B', text: 'They are less spacious.' },
                { key: 'C', text: 'They are in less convenient locations.' },
                { key: 'D', text: 'They are less versatile.' },
                { key: 'E', text: 'They are made of less durable materials.' },
              ],
              answer: 'C',
              explanation,
            },
            {
              number: 24,
              prompt: 'Which other negative feature of twentieth-century stadiums is mentioned?',
              options: [
                { key: 'A', text: 'They are less imaginatively designed.' },
                { key: 'B', text: 'They are less spacious.' },
                { key: 'C', text: 'They are in less convenient locations.' },
                { key: 'D', text: 'They are less versatile.' },
                { key: 'E', text: 'They are made of less durable materials.' },
              ],
              answer: 'D',
              explanation,
            },
            {
              number: 25,
              prompt: 'Which advantage of modern stadium design does the writer mention?',
              options: [
                { key: 'A', text: 'Improved amenities for enjoying sports events.' },
                { key: 'B', text: 'Bringing community life back into cities.' },
                { key: 'C', text: 'Facilitating research into renewable energy.' },
                { key: 'D', text: 'Reducing residents’ electricity use.' },
                { key: 'E', text: 'Providing a site for renewable power generators.' },
              ],
              answer: 'B',
              explanation,
            },
            {
              number: 26,
              prompt: 'Which other advantage of modern stadium design does the writer mention?',
              options: [
                { key: 'A', text: 'Improved amenities for enjoying sports events.' },
                { key: 'B', text: 'Bringing community life back into cities.' },
                { key: 'C', text: 'Facilitating research into renewable energy.' },
                { key: 'D', text: 'Reducing residents’ electricity use.' },
                { key: 'E', text: 'Providing a site for renewable power generators.' },
              ],
              answer: 'E',
              explanation,
            },
          ],
        },
      ],
    },
    {
      title: 'To catch a king',
      subtitle: 'Anna Keay reviews Charles Spencer’s book about the hunt for King Charles II.',
      paragraphs: passage3Paragraphs.map((text) => ({ text })),
      questionGroups: [
        {
          type: 'summary-completion',
          instructions:
            'Complete the summary using the list of phrases A–J. Write the correct letter for each answer.',
          title: 'The story behind the hunt for Charles II',
          wordBank: [
            { key: 'A', text: 'military innovation' },
            { key: 'B', text: 'large reward' },
            { key: 'C', text: 'widespread conspiracy' },
            { key: 'D', text: 'relative safety' },
            { key: 'E', text: 'new government' },
            { key: 'F', text: 'decisive victory' },
            { key: 'G', text: 'political debate' },
            { key: 'H', text: 'strategic alliance' },
            { key: 'I', text: 'popular solution' },
            { key: 'J', text: 'religious conviction' },
          ],
          summary: [
            'Charles made a ',
            { gap: 27 },
            ' with the Scots and abandoned his father’s ',
            { gap: 28 },
            '. The battle at Worcester resulted in a ',
            { gap: 29 },
            ' for Parliament. A ',
            { gap: 30 },
            ' was offered for Charles, who eventually reached ',
            { gap: 31 },
            '.',
          ],
          questions: [
            { number: 27, answers: ['H'], explanation },
            { number: 28, answers: ['J'], explanation },
            { number: 29, answers: ['F'], explanation },
            { number: 30, answers: ['B'], explanation },
            { number: 31, answers: ['D'], explanation },
          ],
        },
        {
          type: 'yes-no-not-given',
          instructions:
            'Do the following statements agree with the writer’s claims? Choose YES, NO or NOT GIVEN.',
          questions: [
            {
              number: 32,
              statement: 'Charles chose Pepys because he considered him trustworthy.',
              answer: 'NOT GIVEN',
              explanation,
            },
            {
              number: 33,
              statement: 'Charles’s personal recollection of the escape lacked sufficient detail.',
              answer: 'NO',
              explanation,
            },
            {
              number: 34,
              statement: 'Charles told Pepys that he had planned his escape before the battle.',
              answer: 'NO',
              explanation,
            },
            {
              number: 35,
              statement: 'The inclusion of Charles’s account is a positive aspect of the book.',
              answer: 'YES',
              explanation,
            },
          ],
        },
        {
          type: 'multiple-choice',
          instructions: 'Choose the correct letter, A, B, C or D.',
          questions: [
            {
              number: 36,
              prompt: 'What is the reviewer’s main purpose in the first paragraph?',
              options: [
                { key: 'A', text: 'Describe the Battle of Worcester.' },
                { key: 'B', text: 'Explain the circumstances leading to Charles II’s escape.' },
                { key: 'C', text: 'Describe Parliamentarian political views.' },
                { key: 'D', text: 'Compare Charles II’s beliefs with his father’s.' },
              ],
              answer: 'B',
              explanation,
            },
            {
              number: 37,
              prompt: 'Why does the reviewer include examples of the fugitives’ behaviour?',
              options: [
                { key: 'A', text: 'To explain how close Charles came to losing his life.' },
                { key: 'B', text: 'To suggest his supporters were badly prepared.' },
                { key: 'C', text: 'To show how vividly the six weeks are brought to life.' },
                { key: 'D', text: 'To argue the events are not well known.' },
              ],
              answer: 'C',
              explanation,
            },
            {
              number: 38,
              prompt: 'What point does the reviewer make about Charles II?',
              options: [
                { key: 'A', text: 'He celebrated what was essentially a defeat.' },
                { key: 'B', text: 'He misunderstood his opponents’ motives.' },
                { key: 'C', text: 'He aimed to restore faith in monarchy.' },
                { key: 'D', text: 'He wanted to be popular.' },
              ],
              answer: 'A',
              explanation,
            },
            {
              number: 39,
              prompt: 'What does the reviewer say about Charles Spencer?',
              options: [
                { key: 'A', text: 'His decision to write the book was surprising.' },
                { key: 'B', text: 'He takes an unbiased approach.' },
                { key: 'C', text: 'His descriptions need more detail.' },
                { key: 'D', text: 'He uses modern idioms.' },
              ],
              answer: 'B',
              explanation,
            },
            {
              number: 40,
              prompt: 'What does the reviewer mean by “doesn’t quite hit the mark”?',
              options: [
                { key: 'A', text: 'It overlooks the impact on ordinary people.' },
                { key: 'B', text: 'It lacks analysis of views on monarchy.' },
                { key: 'C', text: 'It omits Charles’s deception while in hiding.' },
                {
                  key: 'D',
                  text: 'It does not address whether the events influenced Charles later.',
                },
              ],
              answer: 'D',
              explanation,
            },
          ],
        },
      ],
    },
  ],
};
