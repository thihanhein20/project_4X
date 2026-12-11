import type { Question, QuestionGroup } from './content-schema';

/** A one-line reminder of what a question asked, for the answer review. */
export function promptOf(group: QuestionGroup, question: Question): string {
  if ('statement' in question) return question.statement;
  if ('prompt' in question) return question.prompt;
  if ('before' in question) return `${question.before} ______ ${question.after}`.trim();
  if ('paragraph' in question) return `Heading for paragraph ${question.paragraph}`;
  return group.type === 'summary-completion' && group.title
    ? `${group.title}: gap ${question.number}`
    : `Gap ${question.number}`;
}

/** Shows a choice together with its text, e.g. "B — avoid boredom almost completely." */
export function displayAnswer(group: QuestionGroup, question: Question, value: string): string {
  if (value.trim() === '') return '';
  const options =
    group.type === 'matching-headings'
      ? group.headings
      : group.type === 'summary-completion'
        ? group.wordBank
        : 'options' in question
          ? question.options
          : undefined;
  const match = options?.find((option) => option.key.toUpperCase() === value.trim().toUpperCase());
  return match ? `${match.key} — ${match.text}` : value;
}
