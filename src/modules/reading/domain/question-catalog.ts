import type { Question, QuestionGroup, QuestionType, ReadingTestContent } from './content-schema';

/** A question with the context needed for grading and analytics. */
export interface CatalogEntry {
  number: number;
  passageIndex: number;
  type: QuestionType;
  group: QuestionGroup;
  question: Question;
}

/** Flattens a test into its questions, in number order. */
export function buildQuestionCatalog(content: ReadingTestContent): CatalogEntry[] {
  return content.passages.flatMap((passage, passageIndex) =>
    passage.questionGroups.flatMap((group) =>
      group.questions.map((question) => ({
        number: question.number,
        passageIndex,
        type: group.type,
        group,
        question,
      })),
    ),
  );
}

interface HasQuestionNumbers {
  questionGroups: ReadonlyArray<{ questions: ReadonlyArray<{ number: number }> }>;
}

/** Question numbers in a passage (with or without answer key), in order. */
export function questionNumbersOf(passage: HasQuestionNumbers): number[] {
  return passage.questionGroups.flatMap((group) => group.questions.map((q) => q.number));
}
