import { estimateBand } from './band-score';
import type { QuestionType, ReadingTestContent } from './content-schema';
import { acceptedAnswersFor, isCorrectResponse } from './grading';
import { buildQuestionCatalog } from './question-catalog';
import { displayAnswer, promptOf } from './review-format';

export interface CandidateResponse {
  value: string;
  flagged: boolean;
}

export interface ScoreBreakdown {
  correct: number;
  total: number;
}

export interface QuestionReview {
  number: number;
  passageIndex: number;
  type: QuestionType;
  prompt: string;
  /** What the candidate entered, with option text where relevant. Empty when unanswered. */
  response: string;
  flagged: boolean;
  correct: boolean;
  /** Answers marked correct, with option text where relevant. */
  acceptedAnswers: string[];
  explanation: string;
}

export interface AttemptResult {
  rawScore: number;
  maxScore: number;
  band: number;
  byPassage: Array<ScoreBreakdown & { passageIndex: number; title: string }>;
  byType: Array<ScoreBreakdown & { type: QuestionType }>;
  questions: QuestionReview[];
}

/** Marks every question in the selected passages and summarises the outcome. */
export function gradeAttempt(
  content: ReadingTestContent,
  passageIndices: readonly number[],
  responses: ReadonlyMap<number, CandidateResponse>,
): AttemptResult {
  const included = new Set(passageIndices);
  const questions: QuestionReview[] = buildQuestionCatalog(content)
    .filter((entry) => included.has(entry.passageIndex))
    .map(({ number, passageIndex, type, group, question }) => {
      const response = responses.get(number) ?? { value: '', flagged: false };
      return {
        number,
        passageIndex,
        type,
        prompt: promptOf(group, question),
        response: displayAnswer(group, question, response.value),
        flagged: response.flagged,
        correct: isCorrectResponse(group, question, response.value),
        acceptedAnswers: acceptedAnswersFor(question).map((answer) =>
          displayAnswer(group, question, answer),
        ),
        explanation: question.explanation,
      };
    });

  const rawScore = questions.filter((q) => q.correct).length;
  const maxScore = questions.length;

  return {
    rawScore,
    maxScore,
    band: estimateBand(rawScore, maxScore),
    byPassage: passageIndices.map((passageIndex) => ({
      passageIndex,
      title: content.passages[passageIndex]?.title ?? `Passage ${passageIndex + 1}`,
      ...tally(questions.filter((q) => q.passageIndex === passageIndex)),
    })),
    byType: groupByType(questions),
    questions,
  };
}

function tally(questions: readonly QuestionReview[]): ScoreBreakdown {
  return { correct: questions.filter((q) => q.correct).length, total: questions.length };
}

function groupByType(questions: readonly QuestionReview[]): AttemptResult['byType'] {
  const types = [...new Set(questions.map((q) => q.type))];
  return types.map((type) => ({ type, ...tally(questions.filter((q) => q.type === type)) }));
}
