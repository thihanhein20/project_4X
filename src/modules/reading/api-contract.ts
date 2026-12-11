import { z } from 'zod';

import { MAX_ANSWER_LENGTH } from './domain/answer-normalization';
import { ATTEMPT_MODES } from './domain/attempt-policy';

/** Request and response shapes shared by the reading route handlers and the browser. */

export const startAttemptRequestSchema = z.object({
  testSlug: z.string().min(1).max(100),
  mode: z.enum(ATTEMPT_MODES),
  passageIndex: z.number().int().min(0).nullable().optional(),
});
export type StartAttemptRequest = z.infer<typeof startAttemptRequestSchema>;

export interface StartAttemptResponse {
  attemptId: string;
}

export const answerEntrySchema = z.object({
  questionNumber: z.number().int().min(1).max(200),
  value: z.string().max(MAX_ANSWER_LENGTH),
  flagged: z.boolean(),
});
export type AnswerEntry = z.infer<typeof answerEntrySchema>;

export const saveAnswersRequestSchema = z.object({
  answers: z.array(answerEntrySchema).max(200),
});
export type SaveAnswersRequest = z.infer<typeof saveAnswersRequestSchema>;

export interface SaveAnswersResponse {
  savedAt: string;
}

export interface SubmitAttemptResponse {
  attemptId: string;
  status: 'IN_PROGRESS' | 'SUBMITTED';
}
