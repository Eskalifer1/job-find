import type { ReactNode } from 'react';

import { cn } from '@/shared/lib/cn';

interface TagChipProps {
  children: ReactNode;
  className?: string;
}

function TagChip({ children, className }: TagChipProps) {
  return (
    <li className={cn('rounded-full bg-chip px-2 py-1 text-card-body text-ink', className)}>
      {children}
    </li>
  );
}

export { TagChip };
