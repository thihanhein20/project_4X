import { loadEnv } from './env';

const SECRET = 'x'.repeat(32);

describe('loadEnv', () => {
  it('falls back to in-memory storage and a development secret outside production', () => {
    const env = loadEnv({ NODE_ENV: 'development' });
    expect(env.databaseUrl).toBeNull();
    expect(env.accessCodeSecret.length).toBeGreaterThanOrEqual(32);
  });

  it('treats empty strings as unset', () => {
    expect(loadEnv({ NODE_ENV: 'test', DATABASE_URL: '' }).databaseUrl).toBeNull();
  });

  it('requires a database and a secret in production', () => {
    expect(() => loadEnv({ NODE_ENV: 'production', ACCESS_CODE_SECRET: SECRET })).toThrow(
      'DATABASE_URL',
    );
    expect(() =>
      loadEnv({ NODE_ENV: 'production', DATABASE_URL: 'postgresql://db:5432/ix' }),
    ).toThrow('ACCESS_CODE_SECRET');
    expect(
      loadEnv({
        NODE_ENV: 'production',
        DATABASE_URL: 'postgresql://db:5432/ix',
        ACCESS_CODE_SECRET: SECRET,
      }),
    ).toEqual({
      nodeEnv: 'production',
      databaseUrl: 'postgresql://db:5432/ix',
      accessCodeSecret: SECRET,
    });
  });

  it('rejects short secrets and invalid URLs', () => {
    expect(() => loadEnv({ ACCESS_CODE_SECRET: 'short' })).toThrow('at least 32 characters');
    expect(() => loadEnv({ DATABASE_URL: 'not a url' })).toThrow('Invalid environment');
  });
});
