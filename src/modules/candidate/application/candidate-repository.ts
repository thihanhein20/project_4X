import type { Candidate } from '../domain/candidate';

export interface CandidateRepository {
  create(codeHash: string): Promise<Candidate>;
  findByCodeHash(codeHash: string): Promise<Candidate | null>;
  touch(id: string, at: Date): Promise<void>;
}
