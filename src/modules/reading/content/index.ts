import type { ReadingTestContent } from '../domain/content-schema';

import { academicPracticeTest1 } from './academic-practice-test-1';
import { cambridgeIelts17AcademicTest1 } from './cambridge-ielts-17-academic-test-1';
import {
  cambridgeIelts17AcademicTest2,
  cambridgeIelts17AcademicTest3,
  cambridgeIelts17AcademicTest4,
} from './cambridge-ielts-17-academic-tests-2-4';

export interface SeedReadingTest {
  slug: string;
  title: string;
  description: string;
  content: ReadingTestContent;
}

/** Original sample tests loaded by the database seed and by the in-memory store. */
export const SAMPLE_READING_TESTS: readonly SeedReadingTest[] = [
  {
    slug: 'cambridge-ielts-17-academic-test-2',
    title: 'Cambridge IELTS 17 Academic · Test 2',
    description:
      'Three extracted Reading passages and 40 questions in the computer-based test format.',
    content: cambridgeIelts17AcademicTest2,
  },
  {
    slug: 'cambridge-ielts-17-academic-test-3',
    title: 'Cambridge IELTS 17 Academic · Test 3',
    description:
      'Three extracted Reading passages and 40 questions in the computer-based test format.',
    content: cambridgeIelts17AcademicTest3,
  },
  {
    slug: 'cambridge-ielts-17-academic-test-4',
    title: 'Cambridge IELTS 17 Academic · Test 4',
    description:
      'Three extracted Reading passages and 40 questions in the computer-based test format.',
    content: cambridgeIelts17AcademicTest4,
  },
  {
    slug: 'cambridge-ielts-17-academic-test-1',
    title: 'Cambridge IELTS 17 Academic · Test 1',
    description:
      'Three extracted Reading passages and 40 questions in the computer-based test format.',
    content: cambridgeIelts17AcademicTest1,
  },
  {
    slug: 'academic-practice-test-1',
    title: 'Academic Reading Practice Test 1',
    description:
      'Rooftop farming, ice cores and the value of boredom. Three passages, 40 questions.',
    content: academicPracticeTest1,
  },
];
