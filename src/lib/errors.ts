export type AppErrorCode = 'BAD_REQUEST' | 'UNAUTHORIZED' | 'NOT_FOUND' | 'CONFLICT';

/** An expected failure that maps to an HTTP response. Anything else is a 500. */
export class AppError extends Error {
  constructor(
    readonly code: AppErrorCode,
    message: string,
  ) {
    super(message);
    this.name = 'AppError';
  }
}

const APP_ERROR_CODES: ReadonlySet<string> = new Set<AppErrorCode>([
  'BAD_REQUEST',
  'UNAUTHORIZED',
  'NOT_FOUND',
  'CONFLICT',
]);

/**
 * Structural check rather than `instanceof`: the bundler can load this module more than once
 * (for example in the server-component and route layers), producing distinct AppError classes.
 */
export function isAppError(error: unknown, code?: AppErrorCode): error is AppError {
  if (!(error instanceof Error) || error.name !== 'AppError') return false;
  const errorCode = (error as { code?: unknown }).code;
  return (
    typeof errorCode === 'string' && APP_ERROR_CODES.has(errorCode) && (!code || errorCode === code)
  );
}

export const badRequest = (message: string) => new AppError('BAD_REQUEST', message);
export const unauthorized = (message = 'Enter your access code to continue') =>
  new AppError('UNAUTHORIZED', message);
export const notFound = (message: string) => new AppError('NOT_FOUND', message);
export const conflict = (message: string) => new AppError('CONFLICT', message);
