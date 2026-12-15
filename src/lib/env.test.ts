import { loadEnv } from './env';

const SECRET = 'x'.repeat(32);

describe('loadEnv', () => {
  it('falls back to in-memory storage and a development secret outside production', () => {
    const env = loadEnv({ NODE_ENV: 'development' });
    expect(env.heavenAppUrl).toBeNull();
    expect(env.heavenAppKey).toBeNull();
    expect(env.accessCodeSecret.length).toBeGreaterThanOrEqual(32);
  });

  it('requires Heaven App Data and access-code settings in production', () => {
    expect(() => loadEnv({ NODE_ENV: 'production', ACCESS_CODE_SECRET: SECRET })).toThrow(
      'HEAVEN_APP_URL',
    );
    expect(() =>
      loadEnv({
        NODE_ENV: 'production',
        HEAVEN_APP_URL: 'https://heaven.hanindustries.net/data/v1/project_4x_app',
        ACCESS_CODE_SECRET: SECRET,
      }),
    ).toThrow('HEAVEN_APP_KEY');
    expect(
      loadEnv({
        NODE_ENV: 'production',
        HEAVEN_APP_URL: 'https://heaven.hanindustries.net/data/v1/project_4x_app',
        HEAVEN_APP_KEY: 'hv_example-install-secret',
        ACCESS_CODE_SECRET: SECRET,
      }),
    ).toEqual({
      nodeEnv: 'production',
      heavenAppUrl: 'https://heaven.hanindustries.net/data/v1/project_4x_app',
      heavenAppKey: 'hv_example-install-secret',
      accessCodeSecret: SECRET,
    });
  });

  it('requires the Heaven URL and key together', () => {
    expect(() => loadEnv({ HEAVEN_APP_URL: 'https://heaven.example/data/v1/test' })).toThrow(
      'configured together',
    );
  });

  it('rejects short secrets and invalid URLs', () => {
    expect(() => loadEnv({ ACCESS_CODE_SECRET: 'short' })).toThrow('at least 32 characters');
    expect(() => loadEnv({ HEAVEN_APP_URL: 'not a url' })).toThrow('Invalid environment');
  });
});
