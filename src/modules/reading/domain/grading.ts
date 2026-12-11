import { isWithinWordLimit, normalizeChoice, normalizeText } from './answer-normalization';
import type { Question, QuestionGroup } from './content-schema';

/** The answers that are marked correct for a question, as shown in review mode. */
export function acceptedAnswersFor(question: Question): string[] {
  return 'answers' in question ? question.answers : [question.answer];
}

/** Marks a single response. Blank responses are always incorrect. */
export function isCorrectResponse(
  group: QuestionGroup,
  question: Question,
  response: string,
): boolean {
  if (response.trim() === '') return false;
  const accepted = acceptedAnswersFor(question);

  switch (group.type) {
    case 'sentence-completion':
      return matchesFreeText(response, accepted) && isWithinWordLimit(response, group.wordLimit);
    case 'summary-completion':
      if (group.wordBank) return matchesChoice(response, accepted);
      return (
        matchesFreeText(response, accepted) &&
        (!group.wordLimit || isWithinWordLimit(response, group.wordLimit))
      );
    case 'true-false-not-given':
    case 'yes-no-not-given':
    case 'multiple-choice':
    case 'matching-headings':
    case 'matching-information':
      return matchesChoice(response, accepted);
  }
}

function matchesChoice(response: string, accepted: string[]): boolean {
  const value = normalizeChoice(response);
  return accepted.some((answer) => normalizeChoice(answer) === value);
}

function matchesFreeText(response: string, accepted: string[]): boolean {
  const value = normalizeText(response);
  return accepted.some((answer) => normalizeText(answer) === value);
}
