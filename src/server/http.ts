import 'server-only';

import { NextResponse } from 'next/server';
import { z, type ZodType } from 'zod';

import { badRequest, isAppError, type AppErrorCode } from '@/lib/errors';

const STATUS_BY_CODE: Readonly<Record<AppErrorCode, number>> = {
  BAD_REQUEST: 400,
  UNAUTHORIZED: 401,
  NOT_FOUND: 404,
  CONFLICT: 409,
};

export interface ErrorBody {
  error: { code: AppErrorCode | 'INTERNAL_ERROR'; message: string };
}

export function errorResponse(error: unknown): NextResponse<ErrorBody> {
  if (isAppError(error)) {
    return NextResponse.json(
      { error: { code: error.code, message: error.message } },
      { status: STATUS_BY_CODE[error.code] },
    );
  }
  console.error('Unhandled error in route handler', error);
  return NextResponse.json(
    { error: { code: 'INTERNAL_ERROR', message: 'Something went wrong. Please try again.' } },
    { status: 500 },
  );
}

/** Wraps a route handler so expected errors become JSON responses with the right status. */
export function withErrorHandling<Args extends unknown[]>(
  handler: (...args: Args) => Promise<Response>,
): (...args: Args) => Promise<Response> {
  return async (...args) => {
    try {
      return await handler(...args);
    } catch (error) {
      return errorResponse(error);
    }
  };
}

/**
 * Parses and validates a JSON body. Requiring the JSON content type also stops plain
 * cross-site form posts from reaching the handler.
 */
export async function parseJsonBody<T>(request: Request, schema: ZodType<T>): Promise<T> {
  if (!request.headers.get('content-type')?.includes('application/json')) {
    throw badRequest('Expected a JSON request body');
  }
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    throw badRequest('The request body is not valid JSON');
  }
  const parsed = schema.safeParse(body);
  if (!parsed.success) throw badRequest(z.prettifyError(parsed.error));
  return parsed.data;
}
