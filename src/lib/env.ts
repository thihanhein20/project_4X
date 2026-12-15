import { z } from 'zod';

/** Used only outside production so the app runs without configuration. */
const DEVELOPMENT_ACCESS_CODE_SECRET = 'development-only-access-code-secret-never-use-in-prod';

const emptyAsUndefined = (value: unknown) => (value === '' ? undefined : value);

const envSchema = z.object({
  NODE_ENV: z.enum(['development', 'test', 'production']).default('development'),
  HEAVEN_APP_URL: z.preprocess(emptyAsUndefined, z.url().optional()),
  HEAVEN_APP_KEY: z.preprocess(emptyAsUndefined, z.string().min(1).optional()),
  ACCESS_CODE_SECRET: z.preprocess(
    emptyAsUndefined,
    z.string().min(32, 'ACCESS_CODE_SECRET must be at least 32 characters').optional(),
  ),
});

export interface ServerEnv {
  nodeEnv: 'development' | 'test' | 'production';
  /** Both Heaven values are null only when running the in-memory development fallback. */
  heavenAppUrl: string | null;
  heavenAppKey: string | null;
  accessCodeSecret: string;
}

export function loadEnv(source: Record<string, string | undefined> = process.env): ServerEnv {
  const parsed = envSchema.safeParse(source);
  if (!parsed.success) {
    throw new Error(`Invalid environment configuration:\n${z.prettifyError(parsed.error)}`);
  }
  const env = parsed.data;
  const isProduction = env.NODE_ENV === 'production';

  if (Boolean(env.HEAVEN_APP_URL) !== Boolean(env.HEAVEN_APP_KEY)) {
    throw new Error('HEAVEN_APP_URL and HEAVEN_APP_KEY must be configured together');
  }
  if (isProduction && !env.HEAVEN_APP_URL) {
    throw new Error('HEAVEN_APP_URL and HEAVEN_APP_KEY are required in production');
  }
  if (isProduction && !env.ACCESS_CODE_SECRET) {
    throw new Error('ACCESS_CODE_SECRET is required in production');
  }

  return {
    nodeEnv: env.NODE_ENV,
    heavenAppUrl: env.HEAVEN_APP_URL ?? null,
    heavenAppKey: env.HEAVEN_APP_KEY ?? null,
    accessCodeSecret: env.ACCESS_CODE_SECRET ?? DEVELOPMENT_ACCESS_CODE_SECRET,
  };
}
