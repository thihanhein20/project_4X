import { InMemoryCandidateRepository } from '../infrastructure/in-memory-candidate-repository';

import { CandidateService } from './candidate-service';

const SECRET = 'a-test-secret-that-is-long-enough-123';

function createService(codes?: string[]) {
  const repository = new InMemoryCandidateRepository();
  const generateCode = codes ? () => codes.shift() ?? 'ZZZZ-ZZZZ-ZZZZ' : undefined;
  return {
    repository,
    service: new CandidateService({ repository, secret: SECRET, generateCode }),
  };
}

describe('CandidateService', () => {
  it('registers a candidate and finds them again by their code', async () => {
    const { service } = createService();
    const { candidate, accessCode } = await service.register();

    expect(accessCode).toMatch(/^\w{4}-\w{4}-\w{4}$/);
    await expect(service.findByAccessCode(accessCode)).resolves.toEqual(candidate);
    await expect(
      service.findByAccessCode(accessCode.toLowerCase().replaceAll('-', ' ')),
    ).resolves.toEqual(candidate);
  });

  it('retries when a generated code is already taken', async () => {
    const { service } = createService(['AAAA-AAAA-AAAA', 'AAAA-AAAA-AAAA', 'BBBB-BBBB-BBBB']);
    await service.register();
    const second = await service.register();
    expect(second.accessCode).toBe('BBBB-BBBB-BBBB');
  });

  it('gives up after repeated collisions', async () => {
    const { service } = createService(Array(10).fill('AAAA-AAAA-AAAA'));
    await service.register();
    await expect(service.register()).rejects.toThrow('unique access code');
  });

  it('returns null for unknown or malformed codes', async () => {
    const { service } = createService();
    await expect(service.findByAccessCode('AAAA-AAAA-AAAA')).resolves.toBeNull();
    await expect(service.signIn('not a code')).resolves.toBeNull();
  });

  it('records the visit on sign-in', async () => {
    const { service, repository } = createService();
    const { accessCode } = await service.register();
    const touch = vi.spyOn(repository, 'touch');

    await service.signIn(accessCode);

    expect(touch).toHaveBeenCalledOnce();
  });
});
