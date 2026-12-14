import { describe, expect, it } from 'vitest';

import { chooseVisibleCount } from '.';

// A 100px list with a chip that needs 40px: leading items must end by 60px when a chip is shown.
const LIST_WIDTH = 100;
const CHIP_WIDTH = 40;

describe('chooseVisibleCount', () => {
  it.each([
    ['there is nothing to show', [], 0],
    ['one item fits', [40], 1],
    ['every item fits on the line, so no chip is needed', [30, 60, 100], 3],
    ['the last item ends a hair past the line, within rounding', [30, 60, 100.4], 3],
    [
      'the last item ends past the line: the chip needs room, so the items ending by 60 stay',
      [30, 60, 90, 120],
      2,
    ],
    ['an item ends exactly where the chip must start', [30, 60, 120], 2],
    ['the second item ends where the chip would not fit', [50, 70, 120], 1],
    ['the first item alone passes the line: it stays', [140, 180], 1],
    ['the first item fills the line and others follow: it stays', [100, 140], 1],
  ])('%s', (_name, itemRights, expected) => {
    expect(chooseVisibleCount({ itemRights, listWidth: LIST_WIDTH, chipWidth: CHIP_WIDTH })).toBe(
      expected,
    );
  });
});
