import type { ReactNode } from 'react';

import { cn } from '@/shared/lib/cn';

/** Props of a tag pill. */
interface TagChipProps {
  children: ReactNode;
}

/**
 * One pill of the tag row. It keeps its width, except the row's first pill: it ends in an ellipsis
 * rather than outgrow the row, and leaves room for the "+N" pill while the row marks `data-overflow`.
 * The row sets `--chip-width` from its `CHIP_WIDTH_PX`.
 */
function TagChip({ children }: TagChipProps) {
  return (
    <li
      className={cn(
        'shrink-0 whitespace-nowrap rounded-full bg-chip px-2 py-1 text-card-body text-ink',
        'first:max-w-full first:truncate group-data-overflow:first:max-w-[calc(100%-var(--chip-width))]',
      )}
    >
      {children}
    </li>
  );
}

export { TagChip };
