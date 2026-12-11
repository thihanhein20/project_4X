import {
  ACCESS_CODE_ALPHABET,
  formatAccessCode,
  generateAccessCode,
  hashAccessCode,
  normalizeAccessCode,
} from './access-code';

describe('generateAccessCode', () => {
  it('produces three hyphen-separated groups of four unambiguous characters', () => {
    for (let i = 0; i < 50; i += 1) {
      const code = generateAccessCode();
      expect(code).toMatch(/^[A-Z0-9]{4}-[A-Z0-9]{4}-[A-Z0-9]{4}$/);
      for (const char of code.replaceAll('-', '')) expect(ACCESS_CODE_ALPHABET).toContain(char);
    }
  });

  it('never uses easily confused characters', () => {
    expect(ACCESS_CODE_ALPHABET).not.toMatch(/[01OILU]/);
  });

  it('uses the injected random source', () => {
    expect(generateAccessCode(() => 0)).toBe('2222-2222-2222');
  });
});

describe('normalizeAccessCode', () => {
  it('accepts lower case, spaces and hyphens', () => {
    expect(normalizeAccessCode(' k7qm-4xpd 92ht ')).toBe('K7QM4XPD92HT');
  });

  it.each(['', 'K7QM-4XPD', 'K7QM-4XPD-92HT-AAAA', 'K7QM-4XPD-92H0', 'K7QM-4XPD-92H!'])(
    'rejects %j',
    (input) => {
      expect(normalizeAccessCode(input)).toBeNull();
    },
  );
});

describe('formatAccessCode', () => {
  it('inserts hyphens every four characters', () => {
    expect(formatAccessCode('K7QM4XPD92HT')).toBe('K7QM-4XPD-92HT');
  });
});

describe('hashAccessCode', () => {
  it('is deterministic for the same secret and differs between secrets', () => {
    const a = hashAccessCode('K7QM4XPD92HT', 'secret-one');
    expect(a).toBe(hashAccessCode('K7QM4XPD92HT', 'secret-one'));
    expect(a).not.toBe(hashAccessCode('K7QM4XPD92HT', 'secret-two'));
    expect(a).toMatch(/^[0-9a-f]{64}$/);
  });
});
