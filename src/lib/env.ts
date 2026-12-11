import { z } from 'zod';

/** Used only outside production so the app runs without configuration. */
const DEVELOPMENT_ACCESS_CODE_SECRET = 'development-only-access-code-secret-never-use-in-prod';

const emptyAsUndefined = (value: unknown) => (value === '' ? undefined : value);

const envSchema = z.object({
  NODE_ENV: z.enum(['development', 'test', 'production']).default('development'),
  DATABASE_URL: z.preprocess(emptyAsUndefined, z.url().optional()),
  ACCESS_CODE_SECRET: z.preprocess(
    emptyAsUndefined,
    z.string().min(32, 'ACCESS_CODE_SECRET must be at least 32 characters').optional(),
  ),
});

export interface ServerEnv {
  nodeEnv: 'development' | 'test' | 'production';
  /** Null means "use the in-memory store" (never allowed in production). */
  databaseUrl: string | null;
  accessCodeSecret: string;
}

export function loadEnv(source: Record<string, string | undefined> = process.env): ServerEnv {
  const parsed = envSchema.safeParse(source);
  if (!parsed.success) {
    throw new Error(`Invalid environment configuration:\n${z.prettifyError(parsed.error)}`);
  }
  const env = parsed.data;
  const isProduction = env.NODE_ENV === 'production';

  if (isProduction && !env.DATABASE_URL) {
    throw new Error('DATABASE_URL is required in production');
  }
  if (isProduction && !env.ACCESS_CODE_SECRET) {
    throw new Error('ACCESS_CODE_SECRET is required in production');
  }

  return {
    nodeEnv: env.NODE_ENV,
    databaseUrl: env.DATABASE_URL ?? null,
    accessCodeSecret: env.ACCESS_CODE_SECRET ?? DEVELOPMENT_ACCESS_CODE_SECRET,
  };
}
