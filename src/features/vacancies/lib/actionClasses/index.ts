const ACTION_CLASSES = {
  BASE: 'inline-flex min-h-11 items-center justify-center rounded-control px-5 font-semibold motion-safe:transition-colors',
  PRIMARY: 'bg-accent text-surface hover:bg-accent-hover',
  SECONDARY: 'border border-line text-ink hover:border-ink',
} as const;

export { ACTION_CLASSES };
