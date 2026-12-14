// Edges closer than this are the same edge, whatever rounding the browser reports them with.
const EDGE_TOLERANCE_PX = 0.5;

/** What the browser measured of a one-line list that rendered every item. */
interface ChooseVisibleCountInput {
  /** Right edge of each item, in order, in pixels from the list's left edge. */
  itemRights: number[];
  listWidth: number;
  /** Room the trailing "+N" chip needs at the end of the line: its width and the gap before it. */
  chipWidth: number;
}

/**
 * How many leading items of a one-line list to render, in one pass over their right edges. All
 * items when the last one ends within the list; otherwise the items that end early enough to leave
 * `chipWidth` for the "+N" chip. The first item always stays, however narrow the list is.
 * @returns the count of items to render, 0 only for an empty list
 */
function chooseVisibleCount({ itemRights, listWidth, chipWidth }: ChooseVisibleCountInput): number {
  const lastRight = itemRights.at(-1);

  if (lastRight == null) {
    return 0;
  }
  if (lastRight <= listWidth + EDGE_TOLERANCE_PX) {
    return itemRights.length;
  }

  const limit = listWidth - chipWidth + EDGE_TOLERANCE_PX;
  const fitting = itemRights.filter((right) => right <= limit).length;

  return Math.max(1, fitting);
}

export { chooseVisibleCount };
