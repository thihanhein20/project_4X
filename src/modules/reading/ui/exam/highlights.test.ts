import { addHighlight, removeHighlightAt, segmentText } from './highlights';

describe('addHighlight', () => {
  it('adds ranges in reading order', () => {
    const ranges = addHighlight([{ paragraph: 1, start: 0, end: 4 }], {
      paragraph: 0,
      start: 2,
      end: 5,
    });
    expect(ranges).toEqual([
      { paragraph: 0, start: 2, end: 5 },
      { paragraph: 1, start: 0, end: 4 },
    ]);
  });

  it('merges overlapping and touching ranges in the same paragraph', () => {
    let ranges = addHighlight([], { paragraph: 0, start: 0, end: 5 });
    ranges = addHighlight(ranges, { paragraph: 0, start: 10, end: 15 });
    ranges = addHighlight(ranges, { paragraph: 0, start: 5, end: 10 });
    expect(ranges).toEqual([{ paragraph: 0, start: 0, end: 15 }]);
  });

  it('does not merge ranges from different paragraphs', () => {
    const ranges = addHighlight([{ paragraph: 0, start: 0, end: 5 }], {
      paragraph: 1,
      start: 0,
      end: 5,
    });
    expect(ranges).toHaveLength(2);
  });

  it('ignores empty ranges', () => {
    expect(addHighlight([], { paragraph: 0, start: 3, end: 3 })).toEqual([]);
  });
});

describe('removeHighlightAt', () => {
  it('removes only the range under the offset', () => {
    const ranges = [
      { paragraph: 0, start: 0, end: 5 },
      { paragraph: 0, start: 8, end: 12 },
    ];
    expect(removeHighlightAt(ranges, 0, 9)).toEqual([{ paragraph: 0, start: 0, end: 5 }]);
    expect(removeHighlightAt(ranges, 0, 5)).toEqual(ranges);
    expect(removeHighlightAt(ranges, 1, 2)).toEqual(ranges);
  });
});

describe('segmentText', () => {
  it('splits text around highlights', () => {
    expect(segmentText('The quick fox', [{ paragraph: 0, start: 4, end: 9 }])).toEqual([
      { text: 'The ', start: 0, highlighted: false },
      { text: 'quick', start: 4, highlighted: true },
      { text: ' fox', start: 9, highlighted: false },
    ]);
  });

  it('returns the whole text when nothing is highlighted', () => {
    expect(segmentText('abc', [])).toEqual([{ text: 'abc', start: 0, highlighted: false }]);
  });

  it('clips ranges that extend beyond the text', () => {
    expect(segmentText('abc', [{ paragraph: 0, start: 1, end: 99 }])).toEqual([
      { text: 'a', start: 0, highlighted: false },
      { text: 'bc', start: 1, highlighted: true },
    ]);
  });
});
