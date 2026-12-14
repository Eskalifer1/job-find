import { FIRST_PAGE } from '@/api/vacancies/listParams';

/** How far around the current page a layout reaches, and what it does with a lone hidden page. */
interface RangeShape {
  siblings: number;
  fillsLonePage: boolean;
}

/** Below `md:` — first, current, last; from it — two more on each side of the current one. */
const RANGE_SHAPE = {
  NARROW: { siblings: 0, fillsLonePage: false },
  WIDE: { siblings: 2, fillsLonePage: true },
} as const satisfies Record<string, RangeShape>;

/** One entry of the pagination row: a page number, or an ellipsis for a hidden run. */
interface PaginationItem {
  /** Orders the row and is unique in it; an ellipsis sits half a step after the page before it. */
  position: number;
  /** The page number, `null` for an ellipsis. */
  page: number | null;
  /** Whether the row below `md:` draws it. */
  isNarrow: boolean;
  /** Whether the row from `md:` draws it. */
  isWide: boolean;
}

// The positions one layout draws, a gap written as the page before it plus a half.
function drawnPositions(current: number, pages: number, shape: RangeShape): number[] {
  const around = Array.from(
    { length: shape.siblings * 2 + 1 },
    (_, offset) => current - shape.siblings + offset,
  );
  const shown = [...new Set([FIRST_PAGE, ...around, pages])]
    .filter((page) => page >= FIRST_PAGE && page <= pages)
    .sort((first, second) => first - second);

  return shown.flatMap((page, index) => {
    const previous = shown[index - 1] ?? 0;
    const hidden = page - previous - 1;

    if (hidden < 1) {
      return [page];
    }

    return hidden === 1 && shape.fillsLonePage ? [page - 1, page] : [previous + 0.5, page];
  });
}

/**
 * The entries of both pagination layouts merged into one row, so each page is one link and CSS
 * picks what a viewport draws.
 * @param current the page on screen; past `pages`, only the ends are drawn around it
 * @param pages the page count, at least 1
 */
function paginationRange(current: number, pages: number): PaginationItem[] {
  const narrow = new Set(drawnPositions(current, pages, RANGE_SHAPE.NARROW));
  const wide = new Set(drawnPositions(current, pages, RANGE_SHAPE.WIDE));

  return [...new Set([...narrow, ...wide])]
    .sort((first, second) => first - second)
    .map((position) => ({
      position,
      page: Number.isInteger(position) ? position : null,
      isNarrow: narrow.has(position),
      isWide: wide.has(position),
    }));
}

export type { PaginationItem };
export { paginationRange };
