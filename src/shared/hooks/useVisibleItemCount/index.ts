import { type RefObject, useLayoutEffect, useState } from 'react';

import { chooseVisibleCount } from '@/shared/lib/chooseVisibleCount';

// Widths closer than this are the same width, whatever rounding the browser reports them with.
const WIDTH_TOLERANCE_PX = 0.5;

interface Fit {
  items: readonly unknown[];
  count: number;
}

// Reads `list.children`: the items must be the list's direct children, on one line, not shrinking.
function measureCount(list: HTMLElement, itemCount: number, chipWidth: number): number {
  const listRect = list.getBoundingClientRect();
  const itemRights = Array.from(list.children)
    .slice(0, itemCount)
    .map((item) => item.getBoundingClientRect().right - listRect.left);

  return chooseVisibleCount({ itemRights, listWidth: listRect.width, chipWidth });
}

/**
 * Renders every item first, then measures in one layout effect and picks the count before paint.
 * Pass stable `items` (a new array re-measures) and a `chipWidth` equal to the chip's own width.
 */
function useVisibleItemCount(
  listRef: RefObject<HTMLElement | null>,
  items: readonly unknown[],
  chipWidth: number,
): number {
  const [fit, setFit] = useState<Fit | null>(null);
  const isMeasured = fit?.items === items;

  useLayoutEffect(() => {
    const list = listRef.current;

    if (!list || items.length === 0 || isMeasured) {
      return;
    }
    setFit({ items, count: measureCount(list, items.length, chipWidth) });
  }, [chipWidth, isMeasured, items, listRef]);

  useLayoutEffect(() => {
    const list = listRef.current;

    // jsdom has no ResizeObserver; there nothing is ever resized.
    if (!list || !isMeasured || typeof ResizeObserver === 'undefined') {
      return;
    }

    const targets = [list, ...Array.from(list.children)];
    const measuredWidths = new Map(
      targets.map((target) => [target, target.getBoundingClientRect().width]),
    );
    // The observer reports every target once on observe; only a width other than measured counts.
    const observer = new ResizeObserver((entries) => {
      const hasResized = entries.some(({ target, borderBoxSize }) => {
        const inlineSize = borderBoxSize[0]?.inlineSize ?? Number.NaN;

        return !(
          Math.abs(inlineSize - (measuredWidths.get(target) ?? Number.NaN)) < WIDTH_TOLERANCE_PX
        );
      });

      if (hasResized) {
        setFit(null);
      }
    });

    for (const target of targets) {
      observer.observe(target);
    }

    return () => observer.disconnect();
  }, [isMeasured, listRef]);

  return isMeasured ? fit.count : items.length;
}

export { useVisibleItemCount };
