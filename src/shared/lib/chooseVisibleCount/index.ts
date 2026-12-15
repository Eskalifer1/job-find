// Edges closer than this are the same edge, whatever rounding the browser reports them with.
const EDGE_TOLERANCE_PX = 0.5;

interface ChooseVisibleCountInput {
  itemRights: number[];
  listWidth: number;
  chipWidth: number;
}

/** The first item always stays, however narrow the list is. */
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
