import {
  publicReadingTestContentSchema,
  type PublicReadingTestContent,
  type ReadingTestContent,
} from './content-schema';

/**
 * Removes answer keys and explanations so content can be sent to the browser during an attempt.
 * Relies on Zod's default behaviour of stripping keys that the public schema does not declare.
 */
export function toPublicContent(content: ReadingTestContent): PublicReadingTestContent {
  return publicReadingTestContentSchema.parse(content);
}
