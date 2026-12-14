/** Classes the vacancy card, its skeleton and the list's message blocks share. */
const CARD_CLASSES = {
  /** The rounded, bordered, white box. */
  SURFACE: 'rounded-card-mobile border border-line bg-surface md:rounded-card',
  /** The space between the box's edge and its content. */
  PADDING: 'py-4 pr-3 pl-4 md:py-5 md:pr-4 md:pl-6',
  /** The company logo's box, border included, so a letter and an image line up. */
  LOGO_BOX: 'size-12 shrink-0 rounded-logo md:size-14',
  /** The text color of what a closed vacancy mutes. */
  CLOSED_TEXT: 'text-muted',
} as const;

export { CARD_CLASSES };
