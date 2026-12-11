import {
  formatAccessCode,
  generateAccessCode,
  hashAccessCode,
  normalizeAccessCode,
} from '../domain/access-code';
import type { Candidate } from '../domain/candidate';

import type { CandidateRepository } from './candidate-repository';

const MAX_GENERATION_ATTEMPTS = 5;

export interface RegisteredCandidate {
  candidate: Candidate;
  /** Display form of the new access code. Shown once; only its hash is stored. */
  accessCode: string;
}

export interface CandidateServiceDeps {
  repository: CandidateRepository;
  secret: string;
  generateCode?: () => string;
  now?: () => Date;
}

export class CandidateService {
  private readonly repository: CandidateRepository;
  private readonly secret: string;
  private readonly generateCode: () => string;
  private readonly now: () => Date;

  constructor({ repository, secret, generateCode, now }: CandidateServiceDeps) {
    this.repository = repository;
    this.secret = secret;
    this.generateCode = generateCode ?? (() => generateAccessCode());
    this.now = now ?? (() => new Date());
  }

  /** Creates a candidate with a fresh, unused access code. */
  async register(): Promise<RegisteredCandidate> {
    for (let attempt = 0; attempt < MAX_GENERATION_ATTEMPTS; attempt += 1) {
      const canonical = normalizeAccessCode(this.generateCode());
      if (!canonical) continue;
      const codeHash = hashAccessCode(canonical, this.secret);
      if (await this.repository.findByCodeHash(codeHash)) continue;
      const candidate = await this.repository.create(codeHash);
      return { candidate, accessCode: formatAccessCode(canonical) };
    }
    throw new Error('Could not generate a unique access code');
  }

  /** Resolves an access code to its candidate, or null when the code is unknown or malformed. */
  async findByAccessCode(input: string): Promise<Candidate | null> {
    const canonical = normalizeAccessCode(input);
    if (!canonical) return null;
    return this.repository.findByCodeHash(hashAccessCode(canonical, this.secret));
  }

  /** Like `findByAccessCode`, and records the visit. Use on explicit sign-in. */
  async signIn(input: string): Promise<Candidate | null> {
    const candidate = await this.findByAccessCode(input);
    if (candidate) await this.repository.touch(candidate.id, this.now());
    return candidate;
  }
}
