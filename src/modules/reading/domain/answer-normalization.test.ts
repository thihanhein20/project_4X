import {
  isWithinWordLimit,
  normalizeChoice,
  normalizeText,
  splitWords,
} from './answer-normalization';

describe('normalizeText', () => {
  it.each([
    ['  Heat ', 'heat'],
    ['HEAT.', 'heat'],
    ['"heat"', 'heat'],
    ['ice    core', 'ice core'],
    ['800,000', '800000'],
    ['800 000', '800000'],
    ['1,250,000', '1250000'],
    ['well‐known', 'well-known'],
  ])('normalises %j to %j', (input, expected) => {
    expect(normalizeText(input)).toBe(expected);
  });

  it('keeps decimal points and small numbers intact', () => {
    expect(normalizeText('3.5')).toBe('3.5');
    expect(normalizeText('12 34')).toBe('12 34');
  });
});

describe('normalizeChoice', () => {
  it('ignores case and surrounding whitespace', () => {
    expect(normalizeChoice(' not given ')).toBe('NOT GIVEN');
    expect(normalizeChoice('iii')).toBe('III');
  });
});

describe('splitWords', () => {
  it('returns no words for blank input', () => {
    expect(splitWords('   ')).toEqual([]);
  });
});

describe('isWithinWordLimit', () => {
  const twoWords = { maxWords: 2, allowNumber: false };
  const twoWordsAndNumber = { maxWords: 2, allowNumber: true };

  it('counts words', () => {
    expect(isWithinWordLimit('ice core', twoWords)).toBe(true);
    expect(isWithinWordLimit('the ice core', twoWords)).toBe(false);
  });

  it('allows one extra number when permitted', () => {
    expect(isWithinWordLimit('about 800,000 years', twoWordsAndNumber)).toBe(true);
    expect(isWithinWordLimit('about 800,000 years', twoWords)).toBe(false);
    expect(isWithinWordLimit('very old 800 years', twoWordsAndNumber)).toBe(false);
  });
});
