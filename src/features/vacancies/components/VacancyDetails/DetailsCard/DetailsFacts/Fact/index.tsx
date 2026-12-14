import type { ReactNode } from 'react';

import { cn } from '@/shared/lib/cn';

/** Props of one fact. */
interface FactProps {
  label: string;
  children: ReactNode;
  /** Extra classes of the value, such as the muted color of a closed vacancy's salary. */
  valueClassName?: string;
}

/** One labelled value of the facts row: a small muted label over a semibold value. */
function Fact({ label, children, valueClassName }: FactProps) {
  return (
    <div className="flex min-w-0 flex-col gap-0.5">
      <dt className="text-details-label text-muted">{label}</dt>
      <dd className={cn('wrap-break-word font-semibold text-card-salary text-ink', valueClassName)}>
        {children}
      </dd>
    </div>
  );
}

export { Fact };
