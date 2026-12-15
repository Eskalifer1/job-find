import { FIRST_PAGE } from '@/api/vacancies/listParams';

interface RangeShape {
  siblings: number;
  fillsLonePage: boolean;
}

const RANGE_SHAPE = {
  NARROW: { siblings: 0, fillsLonePage: false },
  WIDE: { siblings: 2, fillsLonePage: true },
} as const satisfies Record<string, RangeShape>;

interface PaginationItem {
  /** Orders the row; an ellipsis sits half a step after the page before it. */
  position: number;
  page: number | null;
  isNarrow: boolean;
  isWide: boolean;
}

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

/** Both layouts in one row, so each page is one link and CSS picks what a viewport draws. */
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
