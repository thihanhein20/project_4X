'use client';

import { useRef, useState, type MouseEvent } from 'react';

import { Button } from '@/components/ui/button';

import type { PublicPassage } from '../../domain/content-schema';

import { segmentText, type HighlightRange } from './highlights';

interface PassageViewProps {
  passage: PublicPassage;
  passageNumber: number;
  highlights: readonly HighlightRange[];
  onHighlight(ranges: HighlightRange[]): void;
  onRemoveHighlight(paragraph: number, offset: number): void;
}

type Toolbar =
  | { kind: 'add'; ranges: HighlightRange[]; top: number; left: number }
  | { kind: 'remove'; paragraph: number; offset: number; top: number; left: number };

export function PassageView({
  passage,
  passageNumber,
  highlights,
  onHighlight,
  onRemoveHighlight,
}: PassageViewProps) {
  const articleRef = useRef<HTMLElement>(null);
  const [toolbar, setToolbar] = useState<Toolbar | null>(null);

  function handleMouseUp() {
    const selection = window.getSelection();
    const article = articleRef.current;
    if (!selection || selection.isCollapsed || !article || selection.rangeCount === 0) return;
    const range = selection.getRangeAt(0);
    const ranges = selectionToRanges(article, range);
    if (ranges.length === 0) return;
    setToolbar({ kind: 'add', ranges, ...toolbarPosition(article, range.getBoundingClientRect()) });
  }

  function handleMarkClick(event: MouseEvent<HTMLElement>, paragraph: number, offset: number) {
    const article = articleRef.current;
    if (!article || !window.getSelection()?.isCollapsed) return;
    const position = toolbarPosition(article, event.currentTarget.getBoundingClientRect());
    setToolbar({ kind: 'remove', paragraph, offset, ...position });
  }

  function applyToolbar() {
    if (!toolbar) return;
    if (toolbar.kind === 'add') onHighlight(toolbar.ranges);
    else onRemoveHighlight(toolbar.paragraph, toolbar.offset);
    window.getSelection()?.removeAllRanges();
    setToolbar(null);
  }

  return (
    <article
      ref={articleRef}
      className="relative px-8 py-6 font-serif text-[17px] leading-relaxed"
      onMouseUp={handleMouseUp}
      onMouseDown={() => setToolbar(null)}
    >
      <p className="text-muted-foreground font-sans text-xs font-semibold tracking-wide uppercase">
        Reading Passage {passageNumber}
      </p>
      <h2 className="mt-1 font-sans text-2xl font-bold">{passage.title}</h2>
      {passage.subtitle && <p className="text-muted-foreground mt-1 italic">{passage.subtitle}</p>}

      <div className="mt-6 space-y-4">
        {passage.paragraphs.map((paragraph, index) => (
          <div key={index} className="flex gap-3">
            {paragraph.label && (
              <span
                className="w-5 shrink-0 font-sans font-bold"
                aria-label={`Paragraph ${paragraph.label}`}
              >
                {paragraph.label}
              </span>
            )}
            <p data-paragraph-index={index} className="whitespace-pre-line">
              {segmentText(
                paragraph.text,
                highlights.filter((h) => h.paragraph === index),
              ).map((segment) =>
                segment.highlighted ? (
                  <mark
                    key={segment.start}
                    className="bg-highlight cursor-pointer rounded-sm text-inherit"
                    title="Click to remove highlight"
                    onClick={(event) => handleMarkClick(event, index, segment.start)}
                  >
                    {segment.text}
                  </mark>
                ) : (
                  <span key={segment.start}>{segment.text}</span>
                ),
              )}
            </p>
          </div>
        ))}
      </div>

      {toolbar && (
        <div
          className="absolute z-20 -translate-x-1/2 font-sans"
          style={{ top: toolbar.top, left: toolbar.left }}
          onMouseDown={(event) => event.stopPropagation()}
          onMouseUp={(event) => event.stopPropagation()}
        >
          <Button
            size="sm"
            variant={toolbar.kind === 'add' ? 'primary' : 'secondary'}
            onClick={applyToolbar}
          >
            {toolbar.kind === 'add' ? 'Highlight' : 'Remove highlight'}
          </Button>
        </div>
      )}
    </article>
  );
}

const TOOLBAR_OFFSET_PX = 44;

/** Places the toolbar centred above the target, relative to the article. */
function toolbarPosition(article: HTMLElement, target: DOMRect): { top: number; left: number } {
  const bounds = article.getBoundingClientRect();
  return {
    top: Math.max(0, target.top - bounds.top - TOOLBAR_OFFSET_PX),
    left: target.left - bounds.left + target.width / 2,
  };
}

/** Converts a DOM selection into character ranges within each paragraph it touches. */
function selectionToRanges(container: HTMLElement, range: Range): HighlightRange[] {
  const paragraphs = container.querySelectorAll<HTMLElement>('[data-paragraph-index]');
  const ranges: HighlightRange[] = [];
  paragraphs.forEach((element) => {
    if (!range.intersectsNode(element)) return;
    const paragraph = Number(element.dataset.paragraphIndex);
    const length = element.textContent?.length ?? 0;
    const start = element.contains(range.startContainer)
      ? textOffset(element, range.startContainer, range.startOffset)
      : 0;
    const end = element.contains(range.endContainer)
      ? textOffset(element, range.endContainer, range.endOffset)
      : length;
    if (end > start) ranges.push({ paragraph, start, end });
  });
  return ranges;
}

function textOffset(element: HTMLElement, node: Node, offset: number): number {
  const range = document.createRange();
  range.selectNodeContents(element);
  range.setEnd(node, offset);
  return range.toString().length;
}
