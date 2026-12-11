import type { ReadingTestContent } from '../domain/content-schema';

import { academicPracticeTest1 } from './academic-practice-test-1';

export interface SeedReadingTest {
  slug: string;
  title: string;
  description: string;
  content: ReadingTestContent;
}

/** Original sample tests loaded by the database seed and by the in-memory store. */
export const SAMPLE_READING_TESTS: readonly SeedReadingTest[] = [
  {
    slug: 'academic-practice-test-1',
    title: 'Academic Reading Practice Test 1',
    description:
      'Rooftop farming, ice cores and the value of boredom. Three passages, 40 questions.',
    content: academicPracticeTest1,
  },
];
