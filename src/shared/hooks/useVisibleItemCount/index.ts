import { type RefObject, useLayoutEffect, useState } from 'react';

import { chooseVisibleCount } from '@/shared/lib/chooseVisibleCount';

// Widths closer than this are the same width, whatever rounding the browser reports them with.
const WIDTH_TOLERANCE_PX = 0.5;

/** A measured count, and the items it was measured for. */
interface Fit {
  items: readonly unknown[];
  count: number;
}

// Right edge of each of the list's first `itemCount` children, against the list's own edges.
function measureCount(list: HTMLElement, itemCount: number, chipWidth: number): number {
  const listRect = list.getBoundingClientRect();
  const itemRights = Array.from(list.children)
    .slice(0, itemCount)
    .map((item) => item.getBoundingClientRect().right - listRect.left);

  return chooseVisibleCount({ itemRights, listWidth: listRect.width, chipWidth });
}

/**
 * How many leading items of a one-line list to render, so the rest can be replaced by one "+N"
 * element. Every item renders first; one layout effect reads their right edges and the list's
 * width and picks the count in one pass, before the browser paints. A `ResizeObserver` watches the
 * list and each rendered item, so a resize, a font swap or changed text renders every item and
 * measures again by itself.
 *
 * The list must lay its children out on one line without shrinking them, render the first `count`
 * items, then, only while `count < items.length`, one element for the chip, all as direct children.
 * @param items the items in order; a new array measures again, so pass one that is stable between
 * renders (a prop or state)
 * @param chipWidth pixels the chip needs at the end of the line, including the gap before it; it
 * must match the chip's own classes
 * @returns the number of items to render, never below 1 for a non-empty list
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

    if (list == null || items.length === 0 || isMeasured) {
      return;
    }
    setFit({ items, count: measureCount(list, items.length, chipWidth) });
  }, [chipWidth, isMeasured, items, listRef]);

  useLayoutEffect(() => {
    const list = listRef.current;

    // jsdom has no ResizeObserver; there nothing is ever resized.
    if (list == null || !isMeasured || typeof ResizeObserver === 'undefined') {
      return;
    }

    const targets = [list, ...Array.from(list.children)];
    const measuredWidths = new Map(
      targets.map((target) => [target, target.getBoundingClientRect().width]),
    );
    // The observer reports every target once on observe; only a width other than the measured one counts.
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
