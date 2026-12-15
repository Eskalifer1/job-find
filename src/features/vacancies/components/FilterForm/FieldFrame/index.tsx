import type { ReactNode } from 'react';

import { cn } from '@/shared/lib/cn';

interface FieldFrameProps {
  controlId: string;
  /** The accessible name; the mock draws no visible label, so it is hidden. */
  label: string;
  children: ReactNode;
  icon?: ReactNode;
  iconSide?: 'start' | 'end';
  className?: string | undefined;
}

function FieldFrame({
  controlId,
  label,
  children,
  icon,
  iconSide = 'start',
  className,
}: FieldFrameProps) {
  return (
    <div className={cn('relative min-w-0', className)}>
      <label htmlFor={controlId} className="sr-only">
        {label}
      </label>
      {children}
      {icon ? (
        <span
          className={cn(
            'pointer-events-none absolute top-1/2 -translate-y-1/2 text-muted',
            iconSide === 'start' ? 'left-3' : 'right-3',
          )}
        >
          {icon}
        </span>
      ) : null}
    </div>
  );
}

export { FieldFrame };
