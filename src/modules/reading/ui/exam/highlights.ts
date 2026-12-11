/** Character range highlighted by the candidate within one paragraph of a passage. */
export interface HighlightRange {
  paragraph: number;
  start: number;
  end: number;
}

export interface TextSegment {
  text: string;
  start: number;
  highlighted: boolean;
}

const byPosition = (a: HighlightRange, b: HighlightRange) =>
  a.paragraph - b.paragraph || a.start - b.start;

/** Adds a highlight, merging it with any overlapping or touching highlight in the same paragraph. */
export function addHighlight(
  ranges: readonly HighlightRange[],
  next: HighlightRange,
): HighlightRange[] {
  if (next.end <= next.start) return [...ranges];

  let merged = { ...next };
  const untouched: HighlightRange[] = [];
  for (const range of ranges) {
    const overlaps =
      range.paragraph === merged.paragraph &&
      range.start <= merged.end &&
      merged.start <= range.end;
    if (overlaps) {
      merged = {
        paragraph: merged.paragraph,
        start: Math.min(merged.start, range.start),
        end: Math.max(merged.end, range.end),
      };
    } else {
      untouched.push(range);
    }
  }
  return [...untouched, merged].sort(byPosition);
}

/** Removes the highlight that covers the given character offset, if any. */
export function removeHighlightAt(
  ranges: readonly HighlightRange[],
  paragraph: number,
  offset: number,
): HighlightRange[] {
  return ranges.filter((r) => !(r.paragraph === paragraph && r.start <= offset && offset < r.end));
}

/** Splits paragraph text into plain and highlighted segments for rendering. */
export function segmentText(text: string, ranges: readonly HighlightRange[]): TextSegment[] {
  const segments: TextSegment[] = [];
  let cursor = 0;
  for (const range of [...ranges].sort(byPosition)) {
    const start = Math.max(range.start, cursor);
    const end = Math.min(range.end, text.length);
    if (end <= start) continue;
    if (start > cursor)
      segments.push({ text: text.slice(cursor, start), start: cursor, highlighted: false });
    segments.push({ text: text.slice(start, end), start, highlighted: true });
    cursor = end;
  }
  if (cursor < text.length)
    segments.push({ text: text.slice(cursor), start: cursor, highlighted: false });
  return segments;
}
