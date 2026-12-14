import type { ReactNode } from 'react';

import { cn } from '@/shared/lib/cn';

/** Props of a tag pill. */
interface TagChipProps {
  children: ReactNode;
  /** How the pill behaves in its row: whether it keeps its width, wraps or truncates. */
  className?: string;
}

/** One tag pill. The row it sits in decides how it is sized. */
function TagChip({ children, className }: TagChipProps) {
  return (
    <li className={cn('rounded-full bg-chip px-2 py-1 text-card-body text-ink', className)}>
      {children}
    </li>
  );
}

export { TagChip };
