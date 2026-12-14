import { describe, expect, it } from 'vitest';

import { paginationRange } from '.';

function drawn(current: number, pages: number, breakpoint: 'isNarrow' | 'isWide'): string {
  return paginationRange(current, pages)
    .filter((item) => item[breakpoint])
    .map((item) => {
      if (item.page === null) {
        return '…';
      }

      return item.page === current ? `[${item.page}]` : String(item.page);
    })
    .join(' ');
}

describe('paginationRange', () => {
  it.each([
    [1, 1, '[1]', '[1]'],
    [1, 4, '[1] … 4', '[1] 2 3 4'],
    [1, 40, '[1] … 40', '[1] 2 3 … 40'],
    [2, 40, '1 [2] … 40', '1 [2] 3 4 … 40'],
    [3, 40, '1 … [3] … 40', '1 2 [3] 4 5 … 40'],
    [4, 40, '1 … [4] … 40', '1 2 3 [4] 5 6 … 40'],
    [5, 40, '1 … [5] … 40', '1 2 3 4 [5] 6 7 … 40'],
    [6, 40, '1 … [6] … 40', '1 … 4 5 [6] 7 8 … 40'],
    [38, 40, '1 … [38] … 40', '1 … 36 37 [38] 39 40'],
    [40, 40, '1 … [40]', '1 … 38 39 [40]'],
  ])('draws page %i of %i', (current, pages, narrow, wide) => {
    expect(drawn(current, pages, 'isNarrow')).toBe(narrow);
    expect(drawn(current, pages, 'isWide')).toBe(wide);
  });

  it('gives every entry its own position, in order', () => {
    const positions = paginationRange(6, 40).map((item) => item.position);

    expect(positions).toEqual([...new Set(positions)].sort((first, second) => first - second));
  });
});
