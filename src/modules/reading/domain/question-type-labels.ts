import type { QuestionType } from './content-schema';

export const QUESTION_TYPE_LABELS: Readonly<Record<QuestionType, string>> = {
  'true-false-not-given': 'True / False / Not Given',
  'yes-no-not-given': 'Yes / No / Not Given',
  'multiple-choice': 'Multiple choice',
  'sentence-completion': 'Sentence completion',
  'summary-completion': 'Summary completion',
  'matching-headings': 'Matching headings',
  'matching-information': 'Matching information',
};
