import { randomUUID } from 'node:crypto';

import type { CandidateRepository } from '../application/candidate-repository';
import type { Candidate } from '../domain/candidate';

/** Non-persistent repository for tests and database-free local development. */
export class InMemoryCandidateRepository implements CandidateRepository {
  private readonly byHash = new Map<string, Candidate>();

  async create(codeHash: string): Promise<Candidate> {
    if (this.byHash.has(codeHash)) throw new Error('Duplicate access code');
    const now = new Date();
    const candidate: Candidate = { id: randomUUID(), createdAt: now, lastSeenAt: now };
    this.byHash.set(codeHash, candidate);
    return { ...candidate };
  }

  async findByCodeHash(codeHash: string): Promise<Candidate | null> {
    const candidate = this.byHash.get(codeHash);
    return candidate ? { ...candidate } : null;
  }

  async touch(id: string, at: Date): Promise<void> {
    for (const candidate of this.byHash.values()) {
      if (candidate.id === id) candidate.lastSeenAt = at;
    }
  }
}
