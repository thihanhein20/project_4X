import 'server-only';

import { loadEnv, type ServerEnv } from '@/lib/env';
import { CandidateService } from '@/modules/candidate/application/candidate-service';
import { InMemoryCandidateRepository } from '@/modules/candidate/infrastructure/in-memory-candidate-repository';
import { PrismaCandidateRepository } from '@/modules/candidate/infrastructure/prisma-candidate-repository';
import { ReadingService } from '@/modules/reading/application/reading-service';
import { SAMPLE_READING_TESTS } from '@/modules/reading/content';
import {
  InMemoryReadingAttemptRepository,
  InMemoryReadingTestRepository,
} from '@/modules/reading/infrastructure/in-memory-reading-repositories';
import {
  PrismaReadingAttemptRepository,
  PrismaReadingTestRepository,
} from '@/modules/reading/infrastructure/prisma-reading-repositories';

import { createPrismaClient } from './db';

/** Composition root: the single place where services are wired to their infrastructure. */
export interface Container {
  storage: 'postgres' | 'memory';
  candidates: CandidateService;
  reading: ReadingService;
}

// Kept on globalThis so hot reloads in development reuse connections and in-memory data.
const globalStore = globalThis as typeof globalThis & { __projectIxContainer?: Container };

export function getContainer(): Container {
  globalStore.__projectIxContainer ??= createContainer(loadEnv());
  return globalStore.__projectIxContainer;
}

function createContainer(env: ServerEnv): Container {
  if (env.databaseUrl) {
    const db = createPrismaClient(env.databaseUrl);
    return {
      storage: 'postgres',
      candidates: new CandidateService({
        repository: new PrismaCandidateRepository(db),
        secret: env.accessCodeSecret,
      }),
      reading: new ReadingService({
        tests: new PrismaReadingTestRepository(db),
        attempts: new PrismaReadingAttemptRepository(db),
      }),
    };
  }

  console.warn('DATABASE_URL is not set: using in-memory storage. Data is lost on restart.');
  const tests = new InMemoryReadingTestRepository(SAMPLE_READING_TESTS);
  return {
    storage: 'memory',
    candidates: new CandidateService({
      repository: new InMemoryCandidateRepository(),
      secret: env.accessCodeSecret,
    }),
    reading: new ReadingService({ tests, attempts: new InMemoryReadingAttemptRepository(tests) }),
  };
}
