import 'server-only';

import { loadEnv, type ServerEnv } from '@/lib/env';
import { CandidateService } from '@/modules/candidate/application/candidate-service';
import { HeavenCandidateRepository } from '@/modules/candidate/infrastructure/heaven-candidate-repository';
import { InMemoryCandidateRepository } from '@/modules/candidate/infrastructure/in-memory-candidate-repository';
import { ReadingService } from '@/modules/reading/application/reading-service';
import { SAMPLE_READING_TESTS } from '@/modules/reading/content';
import { HeavenReadingAttemptRepository } from '@/modules/reading/infrastructure/heaven-reading-attempt-repository';
import {
  InMemoryReadingAttemptRepository,
  InMemoryReadingTestRepository,
} from '@/modules/reading/infrastructure/in-memory-reading-repositories';

import { HeavenAppDataClient } from './heaven-app-data';

/** Composition root: the single place where services are wired to their infrastructure. */
export interface Container {
  storage: 'heaven' | 'memory';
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
  if (env.heavenAppUrl && env.heavenAppKey) {
    const heaven = new HeavenAppDataClient(env.heavenAppUrl, env.heavenAppKey);
    const tests = new InMemoryReadingTestRepository(SAMPLE_READING_TESTS);
    return {
      storage: 'heaven',
      candidates: new CandidateService({
        repository: new HeavenCandidateRepository(heaven),
        secret: env.accessCodeSecret,
      }),
      reading: new ReadingService({
        tests,
        attempts: new HeavenReadingAttemptRepository(heaven, tests),
      }),
    };
  }

  console.warn(
    'Heaven App Data is not configured: using in-memory storage. Data is lost on restart.',
  );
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
