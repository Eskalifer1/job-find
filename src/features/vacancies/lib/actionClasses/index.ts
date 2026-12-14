/** Classes of the 44px buttons and links the list's messages and the heading's reset share. */
const ACTION_CLASSES = {
  /** The shape every action shares: 44px tall, rounded, the label centered. */
  BASE: 'inline-flex min-h-11 items-center justify-center rounded-control px-5 font-semibold motion-safe:transition-colors',
  /** The filled action: a retry. */
  PRIMARY: 'bg-accent text-surface hover:bg-accent-hover',
  /** The outlined action: a reset beside a primary one. */
  SECONDARY: 'border border-line text-ink hover:border-ink',
} as const;

export { ACTION_CLASSES };
