import { COPY } from '@/shared/copy';
import CheckIcon from '@/shared/icons/check.svg?react';

/** Props of the remote checkbox. */
interface RemoteCheckboxProps {
  checked: boolean;
  onChange: (checked: boolean) => void;
}

/** The "Віддалено" checkbox: a native one drawn as the mock's 20px box, a white check when on. */
function RemoteCheckbox({ checked, onChange }: RemoteCheckboxProps) {
  return (
    <label className="flex min-h-11 cursor-pointer items-center gap-2 text-base text-ink">
      <span className="relative flex size-5 shrink-0">
        <input
          type="checkbox"
          checked={checked}
          onChange={(event) => onChange(event.target.checked)}
          className="peer size-5 cursor-pointer appearance-none rounded-checkbox border border-line bg-surface checked:border-accent checked:bg-accent"
        />
        <CheckIcon className="pointer-events-none absolute inset-0 hidden size-5 text-surface peer-checked:block" />
      </span>
      {COPY.filters.remote}
    </label>
  );
}

export { RemoteCheckbox };
