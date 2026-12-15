import 'server-only';

export interface HeavenDocument<T> {
  collection: string;
  id: string;
  data: T | null;
  deleted: boolean;
}

interface HeavenPage<T> {
  documents: HeavenDocument<T>[];
  next: string | null;
}

export class HeavenAppDataError extends Error {
  constructor(
    message: string,
    readonly status: number,
  ) {
    super(message);
    this.name = 'HeavenAppDataError';
  }
}

/** Server-only client for the Heaven App Data document API. Never expose its key to the browser. */
export class HeavenAppDataClient {
  private readonly baseUrl: string;

  constructor(
    baseUrl: string,
    private readonly key: string,
  ) {
    this.baseUrl = baseUrl.replace(/\/+$/, '');
  }

  async get<T>(collection: string, id: string): Promise<T | null> {
    try {
      const document = await this.request<HeavenDocument<T>>(
        'GET',
        `collections/${encodeURIComponent(collection)}/${encodeURIComponent(id)}`,
      );
      return document.deleted ? null : document.data;
    } catch (error) {
      if (error instanceof HeavenAppDataError && error.status === 404) return null;
      throw error;
    }
  }

  async put<T>(collection: string, id: string, data: T): Promise<void> {
    await this.request(
      'PUT',
      `collections/${encodeURIComponent(collection)}/${encodeURIComponent(id)}`,
      data,
    );
  }

  async list<T>(collection: string): Promise<HeavenDocument<T>[]> {
    const documents: HeavenDocument<T>[] = [];
    let after: string | null = null;
    do {
      const query = new URLSearchParams({ limit: '500' });
      if (after) query.set('after', after);
      const page = await this.request<HeavenPage<T>>(
        'GET',
        `collections/${encodeURIComponent(collection)}?${query.toString()}`,
      );
      documents.push(...page.documents.filter((document) => !document.deleted && document.data));
      after = page.next;
    } while (after);
    return documents;
  }

  private async request<T = unknown>(
    method: 'GET' | 'PUT',
    path: string,
    body?: unknown,
  ): Promise<T> {
    const response = await fetch(`${this.baseUrl}/${path}`, {
      method,
      headers: {
        Authorization: `Bearer ${this.key}`,
        ...(body === undefined ? {} : { 'Content-Type': 'application/json' }),
      },
      body: body === undefined ? undefined : JSON.stringify(body),
      cache: 'no-store',
    });
    const payload = response.status === 204 ? null : await response.json().catch(() => null);
    if (!response.ok) {
      const message =
        payload &&
        typeof payload === 'object' &&
        'error' in payload &&
        typeof payload.error === 'string'
          ? payload.error
          : `Heaven App Data returned HTTP ${response.status}`;
      throw new HeavenAppDataError(message, response.status);
    }
    return payload as T;
  }
}
