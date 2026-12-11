import type { PrismaClient } from '@/generated/prisma/client';

import type { CandidateRepository } from '../application/candidate-repository';
import type { Candidate } from '../domain/candidate';

const candidateSelect = { id: true, createdAt: true, lastSeenAt: true } as const;

export class PrismaCandidateRepository implements CandidateRepository {
  constructor(private readonly db: PrismaClient) {}

  create(codeHash: string): Promise<Candidate> {
    return this.db.candidate.create({ data: { codeHash }, select: candidateSelect });
  }

  findByCodeHash(codeHash: string): Promise<Candidate | null> {
    return this.db.candidate.findUnique({ where: { codeHash }, select: candidateSelect });
  }

  async touch(id: string, at: Date): Promise<void> {
    await this.db.candidate.update({ where: { id }, data: { lastSeenAt: at } });
  }
}
