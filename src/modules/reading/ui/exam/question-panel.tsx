'use client';

import type { ReactNode } from 'react';

import { cn } from '@/lib/utils';

import {
  TRUE_FALSE_NOT_GIVEN,
  YES_NO_NOT_GIVEN,
  type ChoiceOption,
  type PublicPassage,
  type PublicQuestionGroup,
} from '../../domain/content-schema';

import { EMPTY_ANSWER, type AnswerMap } from './answer-sync';

interface QuestionPanelProps {
  passage: PublicPassage;
  answers: AnswerMap;
  activeQuestion: number | null;
  onAnswer(questionNumber: number, value: string): void;
  onFocusQuestion(questionNumber: number): void;
}

interface GroupProps<T extends PublicQuestionGroup['type']> {
  group: Extract<PublicQuestionGroup, { type: T }>;
  answers: AnswerMap;
  activeQuestion: number | null;
  onAnswer(questionNumber: number, value: string): void;
  onFocusQuestion(questionNumber: number): void;
}

export function QuestionPanel({ passage, ...props }: QuestionPanelProps) {
  return (
    <div className="space-y-10 px-8 py-6">
      {passage.questionGroups.map((group) => {
        const numbers = group.questions.map((q) => q.number);
        const first = Math.min(...numbers);
        const last = Math.max(...numbers);
        return (
          <section key={first} aria-labelledby={`group-${first}`}>
            <h3 id={`group-${first}`} className="text-lg font-bold">
              {first === last ? `Question ${first}` : `Questions ${first}–${last}`}
            </h3>
            <p className="text-muted-foreground mt-1 mb-5 text-sm whitespace-pre-line">
              {group.instructions}
            </p>
            <QuestionGroupView group={group} {...props} />
          </section>
        );
      })}
    </div>
  );
}

function QuestionGroupView({
  group,
  ...props
}: Omit<QuestionPanelProps, 'passage'> & { group: PublicQuestionGroup }) {
  switch (group.type) {
    case 'true-false-not-given':
      return <StatementChoiceGroup group={group} choices={TRUE_FALSE_NOT_GIVEN} {...props} />;
    case 'yes-no-not-given':
      return <StatementChoiceGroup group={group} choices={YES_NO_NOT_GIVEN} {...props} />;
    case 'multiple-choice':
      return <MultipleChoiceGroup group={group} {...props} />;
    case 'sentence-completion':
      return <SentenceCompletionGroup group={group} {...props} />;
    case 'summary-completion':
      return <SummaryCompletionGroup group={group} {...props} />;
    case 'matching-headings':
      return <MatchingHeadingsGroup group={group} {...props} />;
    case 'matching-information':
      return <MatchingInformationGroup group={group} {...props} />;
  }
}

// ---------------------------------------------------------------------------
// Building blocks
// ---------------------------------------------------------------------------

function QuestionBlock({
  number,
  active,
  children,
}: {
  number: number;
  active: boolean;
  children: ReactNode;
}) {
  return (
    <div
      id={`question-${number}`}
      className={cn(
        'flex scroll-mt-6 gap-3 rounded-lg border p-3 transition-colors',
        active ? 'border-primary bg-blue-50/60' : 'border-transparent',
      )}
    >
      <QuestionNumber number={number} />
      <div className="min-w-0 flex-1">{children}</div>
    </div>
  );
}

function QuestionNumber({ number }: { number: number }) {
  return (
    <span className="flex h-7 min-w-7 shrink-0 items-center justify-center rounded border border-slate-400 px-1 text-sm font-bold">
      {number}
    </span>
  );
}

function RadioOptions({
  number,
  options,
  value,
  onAnswer,
  onFocusQuestion,
  label,
}: {
  number: number;
  options: ReadonlyArray<{ value: string; label: ReactNode }>;
  value: string;
  onAnswer(questionNumber: number, value: string): void;
  onFocusQuestion(questionNumber: number): void;
  label: string;
}) {
  return (
    <div role="radiogroup" aria-label={label} className="mt-2 space-y-1">
      {options.map((option) => (
        <label
          key={option.value}
          className={cn(
            'hover:bg-muted flex cursor-pointer items-start gap-2 rounded px-2 py-1.5 text-sm',
            value === option.value && 'bg-blue-50 font-medium',
          )}
        >
          <input
            type="radio"
            name={`question-${number}`}
            value={option.value}
            checked={value === option.value}
            onChange={() => onAnswer(number, option.value)}
            onFocus={() => onFocusQuestion(number)}
            className="accent-primary mt-0.5"
          />
          <span>{option.label}</span>
        </label>
      ))}
    </div>
  );
}

function GapInput({
  number,
  value,
  onAnswer,
  onFocusQuestion,
}: {
  number: number;
  value: string;
  onAnswer(questionNumber: number, value: string): void;
  onFocusQuestion(questionNumber: number): void;
}) {
  return (
    <input
      type="text"
      aria-label={`Question ${number}`}
      placeholder={String(number)}
      autoComplete="off"
      spellCheck={false}
      maxLength={100}
      value={value}
      onChange={(event) => onAnswer(number, event.target.value)}
      onFocus={() => onFocusQuestion(number)}
      className="focus-visible:outline-primary mx-1 h-8 w-40 rounded border border-slate-400 bg-white px-2 text-center font-sans text-sm placeholder:font-bold placeholder:text-slate-400 focus-visible:outline-2"
    />
  );
}

function ChoiceSelect({
  number,
  value,
  options,
  onAnswer,
  onFocusQuestion,
  className,
}: {
  number: number;
  value: string;
  options: readonly string[];
  onAnswer(questionNumber: number, value: string): void;
  onFocusQuestion(questionNumber: number): void;
  className?: string;
}) {
  return (
    <select
      aria-label={`Question ${number}`}
      value={value}
      onChange={(event) => onAnswer(number, event.target.value)}
      onFocus={() => onFocusQuestion(number)}
      className={cn(
        'focus-visible:outline-primary h-8 rounded border border-slate-400 bg-white px-2 font-sans text-sm focus-visible:outline-2',
        className,
      )}
    >
      <option value="">{number}</option>
      {options.map((option) => (
        <option key={option} value={option}>
          {option}
        </option>
      ))}
    </select>
  );
}

function OptionList({ title, options }: { title: string; options: readonly ChoiceOption[] }) {
  return (
    <div className="border-border bg-muted/50 mb-5 rounded-lg border p-4">
      <p className="mb-2 text-sm font-semibold">{title}</p>
      <dl className="grid gap-1 text-sm">
        {options.map((option) => (
          <div key={option.key} className="flex gap-3">
            <dt className="w-8 shrink-0 font-bold">{option.key}</dt>
            <dd>{option.text}</dd>
          </div>
        ))}
      </dl>
    </div>
  );
}

const answerOf = (answers: AnswerMap, number: number) => (answers[number] ?? EMPTY_ANSWER).value;

// ---------------------------------------------------------------------------
// Question groups
// ---------------------------------------------------------------------------

function StatementChoiceGroup({
  group,
  choices,
  answers,
  activeQuestion,
  onAnswer,
  onFocusQuestion,
}: GroupProps<'true-false-not-given' | 'yes-no-not-given'> & { choices: readonly string[] }) {
  const options = choices.map((choice) => ({ value: choice, label: choice }));
  return (
    <div className="space-y-2">
      {group.questions.map((question) => (
        <QuestionBlock
          key={question.number}
          number={question.number}
          active={activeQuestion === question.number}
        >
          <p>{question.statement}</p>
          <RadioOptions
            number={question.number}
            label={`Question ${question.number}`}
            options={options}
            value={answerOf(answers, question.number)}
            onAnswer={onAnswer}
            onFocusQuestion={onFocusQuestion}
          />
        </QuestionBlock>
      ))}
    </div>
  );
}

function MultipleChoiceGroup({
  group,
  answers,
  activeQuestion,
  onAnswer,
  onFocusQuestion,
}: GroupProps<'multiple-choice'>) {
  return (
    <div className="space-y-4">
      {group.questions.map((question) => (
        <QuestionBlock
          key={question.number}
          number={question.number}
          active={activeQuestion === question.number}
        >
          <p>{question.prompt}</p>
          <RadioOptions
            number={question.number}
            label={`Question ${question.number}`}
            options={question.options.map((option) => ({
              value: option.key,
              label: (
                <>
                  <span className="mr-2 font-bold">{option.key}</span>
                  {option.text}
                </>
              ),
            }))}
            value={answerOf(answers, question.number)}
            onAnswer={onAnswer}
            onFocusQuestion={onFocusQuestion}
          />
        </QuestionBlock>
      ))}
    </div>
  );
}

function SentenceCompletionGroup({
  group,
  answers,
  activeQuestion,
  onAnswer,
  onFocusQuestion,
}: GroupProps<'sentence-completion'>) {
  return (
    <div className="space-y-2">
      {group.questions.map((question) => (
        <QuestionBlock
          key={question.number}
          number={question.number}
          active={activeQuestion === question.number}
        >
          <p className="leading-loose">
            {question.before}
            <GapInput
              number={question.number}
              value={answerOf(answers, question.number)}
              onAnswer={onAnswer}
              onFocusQuestion={onFocusQuestion}
            />
            {question.after}
          </p>
        </QuestionBlock>
      ))}
    </div>
  );
}

function SummaryCompletionGroup({
  group,
  answers,
  activeQuestion,
  onAnswer,
  onFocusQuestion,
}: GroupProps<'summary-completion'>) {
  const bankKeys = group.wordBank?.map((option) => option.key) ?? [];
  return (
    <div>
      {group.wordBank && <OptionList title="Word list" options={group.wordBank} />}
      <div className="border-border rounded-lg border p-5">
        {group.title && <p className="mb-3 text-center font-bold">{group.title}</p>}
        <p className="leading-[2.6]">
          {group.summary.map((segment, index) =>
            typeof segment === 'string' ? (
              <span key={index}>{segment}</span>
            ) : (
              <span
                key={index}
                id={`question-${segment.gap}`}
                className={cn(
                  'scroll-mt-6 rounded',
                  activeQuestion === segment.gap && 'ring-primary ring-2 ring-offset-2',
                )}
              >
                {group.wordBank ? (
                  <ChoiceSelect
                    number={segment.gap}
                    value={answerOf(answers, segment.gap)}
                    options={bankKeys}
                    onAnswer={onAnswer}
                    onFocusQuestion={onFocusQuestion}
                    className="mx-1"
                  />
                ) : (
                  <GapInput
                    number={segment.gap}
                    value={answerOf(answers, segment.gap)}
                    onAnswer={onAnswer}
                    onFocusQuestion={onFocusQuestion}
                  />
                )}
              </span>
            ),
          )}
        </p>
      </div>
    </div>
  );
}

function MatchingHeadingsGroup({
  group,
  answers,
  activeQuestion,
  onAnswer,
  onFocusQuestion,
}: GroupProps<'matching-headings'>) {
  const keys = group.headings.map((heading) => heading.key);
  return (
    <div>
      <OptionList title="List of Headings" options={group.headings} />
      <div className="space-y-2">
        {group.questions.map((question) => (
          <QuestionBlock
            key={question.number}
            number={question.number}
            active={activeQuestion === question.number}
          >
            <div className="flex flex-wrap items-center gap-3">
              <span>Paragraph {question.paragraph}</span>
              <ChoiceSelect
                number={question.number}
                value={answerOf(answers, question.number)}
                options={keys}
                onAnswer={onAnswer}
                onFocusQuestion={onFocusQuestion}
                className="min-w-24"
              />
            </div>
          </QuestionBlock>
        ))}
      </div>
    </div>
  );
}

function MatchingInformationGroup({
  group,
  answers,
  activeQuestion,
  onAnswer,
  onFocusQuestion,
}: GroupProps<'matching-information'>) {
  return (
    <div className="space-y-2">
      {group.questions.map((question) => (
        <QuestionBlock
          key={question.number}
          number={question.number}
          active={activeQuestion === question.number}
        >
          <div className="flex flex-wrap items-center justify-between gap-3">
            <p className="flex-1">{question.statement}</p>
            <ChoiceSelect
              number={question.number}
              value={answerOf(answers, question.number)}
              options={group.options}
              onAnswer={onAnswer}
              onFocusQuestion={onFocusQuestion}
            />
          </div>
        </QuestionBlock>
      ))}
    </div>
  );
}
