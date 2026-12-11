import { z } from 'zod';

import { badRequest, conflict, isAppError, notFound, unauthorized } from '@/lib/errors';

import { errorResponse, parseJsonBody, withErrorHandling } from './http';

const jsonRequest = (body: string, contentType = 'application/json') =>
  new Request('http://localhost/api', {
    method: 'POST',
    body,
    headers: { 'content-type': contentType },
  });

describe('errorResponse', () => {
  it.each([
    [badRequest('x'), 400],
    [unauthorized(), 401],
    [notFound('x'), 404],
    [conflict('x'), 409],
  ])('maps %s to HTTP %i', async (error, status) => {
    const response = errorResponse(error);
    expect(response.status).toBe(status);
    expect(await response.json()).toEqual({ error: { code: error.code, message: error.message } });
  });

  it('hides unexpected errors behind a generic 500', async () => {
    vi.spyOn(console, 'error').mockImplementation(() => undefined);
    const response = errorResponse(new Error('database password is hunter2'));
    expect(response.status).toBe(500);
    expect(JSON.stringify(await response.json())).not.toContain('hunter2');
  });
});

describe('withErrorHandling', () => {
  it('converts thrown errors into responses', async () => {
    const handler = withErrorHandling(async () => {
      throw notFound('Missing');
    });
    expect((await handler()).status).toBe(404);
  });
});

describe('parseJsonBody', () => {
  const schema = z.object({ name: z.string() });

  it('returns validated data', async () => {
    await expect(parseJsonBody(jsonRequest('{"name":"ix"}'), schema)).resolves.toEqual({
      name: 'ix',
    });
  });

  it.each([
    ['a non-JSON content type', jsonRequest('{"name":"ix"}', 'text/plain')],
    ['malformed JSON', jsonRequest('{oops')],
    ['an invalid shape', jsonRequest('{"name":1}')],
  ])('rejects %s', async (_case, request) => {
    await expect(parseJsonBody(request, schema)).rejects.toMatchObject({ code: 'BAD_REQUEST' });
  });
});

describe('isAppError', () => {
  it('recognises app errors structurally, including copies from another bundle', () => {
    const copy = Object.assign(new Error('Missing'), { name: 'AppError', code: 'NOT_FOUND' });
    expect(isAppError(copy)).toBe(true);
    expect(isAppError(copy, 'NOT_FOUND')).toBe(true);
    expect(isAppError(copy, 'CONFLICT')).toBe(false);
    expect(isAppError(new Error('plain'))).toBe(false);
    expect(isAppError(Object.assign(new Error('x'), { name: 'AppError', code: 'TEAPOT' }))).toBe(
      false,
    );
  });
});
