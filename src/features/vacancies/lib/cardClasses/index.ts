/** Classes the vacancy card, its skeleton and the list's message blocks share. */
const CARD_CLASSES = {
  /** The rounded, bordered, white box. */
  SURFACE: 'rounded-card-mobile border border-line bg-surface md:rounded-card',
  /** The space between the box's edge and its content. */
  PADDING: 'py-4 pr-3 pl-4 md:py-5 md:pr-4 md:pl-6',
  /** The company logo's box, border included, so a letter and an image line up. */
  LOGO_BOX: 'size-12 shrink-0 rounded-logo md:size-14',
  /**
   * A tag pill in the card's one-line row: it keeps its width, except the first, which ends in an
   * ellipsis rather than outgrow the row and leaves room for the "+N" pill while the row marks
   * `data-overflow` (the row sets `--chip-width`).
   */
  TAG_IN_ROW:
    'shrink-0 whitespace-nowrap first:max-w-full first:truncate group-data-overflow:first:max-w-[calc(100%-var(--chip-width))]',
  /** The text color of what a closed vacancy mutes. */
  CLOSED_TEXT: 'text-muted',
} as const;

export { CARD_CLASSES };
