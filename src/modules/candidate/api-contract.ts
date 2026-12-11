import { z } from 'zod';

export const signInRequestSchema = z.object({
  accessCode: z.string().trim().min(1, 'Enter your access code').max(40),
});
export type SignInRequest = z.infer<typeof signInRequestSchema>;

export interface CandidateSessionResponse {
  accessCode: string;
}
