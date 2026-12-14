import { COPY } from '@/shared/copy';
import { cn } from '@/shared/lib/cn';

import { RemoteCheckbox } from './RemoteCheckbox';

/** Props of the form's actions. */
interface FilterActionsProps {
  remote: boolean;
  onRemoteChange: (remote: boolean) => void;
  className?: string;
}

/** The remote checkbox and the "Знайти" submit button; the button is full width below `sm:`. */
function FilterActions({ remote, onRemoteChange, className }: FilterActionsProps) {
  return (
    <div className={cn('flex flex-col gap-3.75 sm:flex-row sm:items-center', className)}>
      <RemoteCheckbox checked={remote} onChange={onRemoteChange} />
      <button
        type="submit"
        className="h-11 rounded-control bg-accent px-6 font-semibold text-base text-surface hover:bg-accent-hover motion-safe:transition-colors sm:w-auto"
      >
        {COPY.filters.submit}
      </button>
    </div>
  );
}

export { FilterActions };
