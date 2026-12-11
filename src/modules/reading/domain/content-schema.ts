import { z } from 'zod';

/**
 * Reading test content.
 *
 * Every schema comes in two layers:
 * - a *public* schema, which is what the candidate's browser receives during an attempt;
 * - a *full* schema, which extends it with the answer key and explanations.
 *
 * Zod strips unknown keys, so parsing full content with a public schema removes answers.
 * See `toPublicContent` in ./public-content.ts.
 */

export const QUESTION_TYPES = [
  'true-false-not-given',
  'yes-no-not-given',
  'multiple-choice',
  'sentence-completion',
  'summary-completion',
  'matching-headings',
  'matching-information',
] as const;

export type QuestionType = (typeof QUESTION_TYPES)[number];

export const TRUE_FALSE_NOT_GIVEN = ['TRUE', 'FALSE', 'NOT GIVEN'] as const;
export const YES_NO_NOT_GIVEN = ['YES', 'NO', 'NOT GIVEN'] as const;

const questionNumber = z.number().int().min(1);
const explanation = z.string().min(1);
const acceptedAnswers = z.array(z.string().trim().min(1)).min(1);

const optionSchema = z.object({
  key: z.string().min(1),
  text: z.string().min(1),
});

const wordLimitSchema = z.object({
  maxWords: z.number().int().min(1),
  /** When true, a single number may be written in addition to the words (e.g. "TWO WORDS AND/OR A NUMBER"). */
  allowNumber: z.boolean().default(false),
});

const paragraphSchema = z.object({
  /** Paragraph letter, used by matching questions (A, B, C, ...). */
  label: z
    .string()
    .regex(/^[A-Z]$/)
    .optional(),
  text: z.string().min(1),
});

/** A gap in a summary refers to the question number that fills it. */
const summarySegmentSchema = z.union([z.string(), z.object({ gap: questionNumber })]);

// ---------------------------------------------------------------------------
// Public (answer-free) schemas
// ---------------------------------------------------------------------------

const publicStatementQuestion = z.object({ number: questionNumber, statement: z.string().min(1) });
const publicMultipleChoiceQuestion = z.object({
  number: questionNumber,
  prompt: z.string().min(1),
  options: z.array(optionSchema).min(2),
});
const publicSentenceQuestion = z.object({
  number: questionNumber,
  before: z.string(),
  after: z.string(),
});
const publicGapQuestion = z.object({ number: questionNumber });
const publicHeadingQuestion = z.object({ number: questionNumber, paragraph: z.string().min(1) });

const groupBase = { instructions: z.string().min(1) };

const publicTrueFalseGroup = z.object({
  type: z.literal('true-false-not-given'),
  ...groupBase,
  questions: z.array(publicStatementQuestion).min(1),
});
const publicYesNoGroup = z.object({
  type: z.literal('yes-no-not-given'),
  ...groupBase,
  questions: z.array(publicStatementQuestion).min(1),
});
const publicMultipleChoiceGroup = z.object({
  type: z.literal('multiple-choice'),
  ...groupBase,
  questions: z.array(publicMultipleChoiceQuestion).min(1),
});
const publicSentenceCompletionGroup = z.object({
  type: z.literal('sentence-completion'),
  ...groupBase,
  wordLimit: wordLimitSchema,
  questions: z.array(publicSentenceQuestion).min(1),
});
const publicSummaryCompletionGroup = z.object({
  type: z.literal('summary-completion'),
  ...groupBase,
  title: z.string().optional(),
  /** Present when the candidate chooses from a word bank instead of copying words from the passage. */
  wordBank: z.array(optionSchema).optional(),
  wordLimit: wordLimitSchema.optional(),
  summary: z.array(summarySegmentSchema).min(1),
  questions: z.array(publicGapQuestion).min(1),
});
const publicMatchingHeadingsGroup = z.object({
  type: z.literal('matching-headings'),
  ...groupBase,
  headings: z.array(optionSchema).min(2),
  questions: z.array(publicHeadingQuestion).min(1),
});
const publicMatchingInformationGroup = z.object({
  type: z.literal('matching-information'),
  ...groupBase,
  /** The paragraph letters the candidate can choose from. */
  options: z.array(z.string().regex(/^[A-Z]$/)).min(2),
  questions: z.array(publicStatementQuestion).min(1),
});

export const publicQuestionGroupSchema = z.discriminatedUnion('type', [
  publicTrueFalseGroup,
  publicYesNoGroup,
  publicMultipleChoiceGroup,
  publicSentenceCompletionGroup,
  publicSummaryCompletionGroup,
  publicMatchingHeadingsGroup,
  publicMatchingInformationGroup,
]);

const publicPassageSchema = z.object({
  title: z.string().min(1),
  subtitle: z.string().optional(),
  paragraphs: z.array(paragraphSchema).min(1),
  questionGroups: z.array(publicQuestionGroupSchema).min(1),
});

export const publicReadingTestContentSchema = z.object({
  passages: z.array(publicPassageSchema).min(1),
});

// ---------------------------------------------------------------------------
// Full schemas (with answer key)
// ---------------------------------------------------------------------------

const keyed = { explanation };

const trueFalseGroup = publicTrueFalseGroup.extend({
  questions: z
    .array(publicStatementQuestion.extend({ answer: z.enum(TRUE_FALSE_NOT_GIVEN), ...keyed }))
    .min(1),
});
const yesNoGroup = publicYesNoGroup.extend({
  questions: z
    .array(publicStatementQuestion.extend({ answer: z.enum(YES_NO_NOT_GIVEN), ...keyed }))
    .min(1),
});
const multipleChoiceGroup = publicMultipleChoiceGroup.extend({
  questions: z
    .array(
      publicMultipleChoiceQuestion
        .extend({ answer: z.string().min(1), ...keyed })
        .refine((q) => q.options.some((o) => o.key === q.answer), {
          message: 'The answer must be one of the option keys',
        }),
    )
    .min(1),
});
const sentenceCompletionGroup = publicSentenceCompletionGroup.extend({
  questions: z.array(publicSentenceQuestion.extend({ answers: acceptedAnswers, ...keyed })).min(1),
});
const summaryCompletionGroup = publicSummaryCompletionGroup
  .extend({
    questions: z.array(publicGapQuestion.extend({ answers: acceptedAnswers, ...keyed })).min(1),
  })
  .refine(
    (group) => {
      const gaps = group.summary.flatMap((s) => (typeof s === 'string' ? [] : [s.gap]));
      const numbers = group.questions.map((q) => q.number);
      return gaps.length === numbers.length && numbers.every((n) => gaps.includes(n));
    },
    { message: 'Every summary gap must match exactly one question' },
  )
  .refine(
    (group) =>
      !group.wordBank ||
      group.questions.every((q) =>
        q.answers.every((a) => group.wordBank!.some((o) => o.key === a)),
      ),
    { message: 'Word-bank answers must be word-bank keys' },
  )
  .refine((group) => Boolean(group.wordBank) !== Boolean(group.wordLimit), {
    message: 'A summary needs either a word bank or a word limit, not both',
  });
const matchingHeadingsGroup = publicMatchingHeadingsGroup
  .extend({
    questions: z
      .array(publicHeadingQuestion.extend({ answer: z.string().min(1), ...keyed }))
      .min(1),
  })
  .refine((group) => group.questions.every((q) => group.headings.some((h) => h.key === q.answer)), {
    message: 'Every answer must be one of the heading keys',
  });
const matchingInformationGroup = publicMatchingInformationGroup
  .extend({
    questions: z
      .array(
        publicStatementQuestion.extend({
          answer: z.string().regex(/^[A-Z]$/),
          ...keyed,
        }),
      )
      .min(1),
  })
  .refine((group) => group.questions.every((q) => group.options.includes(q.answer)), {
    message: 'Every answer must be one of the paragraph options',
  });

export const questionGroupSchema = z.union([
  trueFalseGroup,
  yesNoGroup,
  multipleChoiceGroup,
  sentenceCompletionGroup,
  summaryCompletionGroup,
  matchingHeadingsGroup,
  matchingInformationGroup,
]);

const passageSchema = publicPassageSchema.extend({
  questionGroups: z.array(questionGroupSchema).min(1),
});

export const readingTestContentSchema = z
  .object({ passages: z.array(passageSchema).min(1) })
  .refine(
    (content) => {
      const numbers = content.passages.flatMap((p) =>
        p.questionGroups.flatMap((g) => g.questions.map((q) => q.number)),
      );
      return numbers.every((n, i) => n === i + 1);
    },
    { message: 'Question numbers must run consecutively from 1 in reading order' },
  );

export type ReadingTestContent = z.infer<typeof readingTestContentSchema>;
export type Passage = ReadingTestContent['passages'][number];
export type QuestionGroup = z.infer<typeof questionGroupSchema>;
export type Question = QuestionGroup['questions'][number];
export type WordLimit = z.infer<typeof wordLimitSchema>;

export type PublicReadingTestContent = z.infer<typeof publicReadingTestContentSchema>;
export type PublicPassage = PublicReadingTestContent['passages'][number];
export type PublicQuestionGroup = z.infer<typeof publicQuestionGroupSchema>;
export type Paragraph = z.infer<typeof paragraphSchema>;
export type ChoiceOption = z.infer<typeof optionSchema>;
