import type { ReactNode } from 'react';

import { cn } from '@/shared/lib/cn';

/** Props of the field frame. */
interface FieldFrameProps {
  /** The `id` of the control inside, which the hidden label names. */
  controlId: string;
  /** The control's accessible name; the mock draws none, so it is visually hidden. */
  label: string;
  /** The control: an `<input>` or `<select>` carrying `controlId`. */
  children: ReactNode;
  /** A decorative icon drawn over the control; it never takes a click. */
  icon?: ReactNode;
  /** Which edge of the control the icon sits on. */
  iconSide?: 'start' | 'end';
  /** Width and flex classes the form lays this field out with. */
  className?: string | undefined;
}

/** A form field's frame: the hidden label, the control, and an optional icon drawn over it. */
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
