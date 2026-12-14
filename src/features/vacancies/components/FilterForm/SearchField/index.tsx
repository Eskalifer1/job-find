import { useId } from 'react';

import { COPY } from '@/shared/copy';
import { useFocusBeforeAction } from '@/shared/hooks/useFocusBeforeAction';
import CloseIcon from '@/shared/icons/close.svg?react';
import SearchIcon from '@/shared/icons/search.svg?react';
import { cn } from '@/shared/lib/cn';

import { FIELD_CLASSES } from '../../../lib/fieldClasses';
import { FieldFrame } from '../FieldFrame';

/** Props of the search field. */
interface SearchFieldProps {
  value: string;
  onChange: (value: string) => void;
  /** Clears the field; the button shows only while the field has text. Focus moves to the input first. */
  onClear: () => void;
  className?: string | undefined;
}

/** The "Посада або компанія" search box, with a × that empties it and keeps focus in the box. */
function SearchField({ value, onChange, onClear, className }: SearchFieldProps) {
  const id = useId();
  // The × unmounts as the field empties; focus returns to the input instead of dropping to the body.
  const { targetRef: inputRef, runAction: clearAndFocus } =
    useFocusBeforeAction<HTMLInputElement>(onClear);

  return (
    <FieldFrame
      controlId={id}
      label={COPY.filters.searchLabel}
      icon={<SearchIcon className="size-6" />}
      className={className}
    >
      <input
        ref={inputRef}
        id={id}
        type="search"
        value={value}
        placeholder={COPY.filters.searchLabel}
        autoComplete="off"
        onChange={(event) => onChange(event.target.value)}
        // The native cancel button would sit beside ours as a second ×.
        className={cn(
          FIELD_CLASSES.CONTROL,
          FIELD_CLASSES.ICON_START_PADDING,
          FIELD_CLASSES.ICON_END_PADDING,
          '[&::-webkit-search-cancel-button]:hidden',
        )}
      />
      {value === '' ? null : (
        <button
          type="button"
          aria-label={COPY.filters.clearSearch}
          onClick={clearAndFocus}
          className="absolute top-0 right-0 flex size-11 items-center justify-center rounded-control text-muted hover:text-ink motion-safe:transition-colors"
        >
          <CloseIcon className="size-6" />
        </button>
      )}
    </FieldFrame>
  );
}

export { SearchField };
