import type { HeavenAppDataClient } from '@/server/heaven-app-data';

import type { CandidateRepository } from '../application/candidate-repository';
import type { Candidate } from '../domain/candidate';

const COLLECTION = 'candidates';

export class HeavenCandidateRepository implements CandidateRepository {
  constructor(private readonly heaven: HeavenAppDataClient) {}

  async create(codeHash: string): Promise<Candidate> {
    const candidate: Candidate = {
      id: codeHash,
      createdAt: new Date(),
      lastSeenAt: new Date(),
    };
    await this.heaven.put(COLLECTION, codeHash, candidate);
    return candidate;
  }

  async findByCodeHash(codeHash: string): Promise<Candidate | null> {
    const candidate = await this.heaven.get<Candidate>(COLLECTION, codeHash);
    return candidate ? fromStoredCandidate(candidate) : null;
  }

  async touch(id: string, at: Date): Promise<void> {
    const candidate = await this.heaven.get<Candidate>(COLLECTION, id);
    if (candidate) await this.heaven.put(COLLECTION, id, { ...candidate, lastSeenAt: at });
  }
}

function fromStoredCandidate(candidate: Candidate): Candidate {
  return {
    ...candidate,
    createdAt: new Date(candidate.createdAt),
    lastSeenAt: new Date(candidate.lastSeenAt),
  };
}
