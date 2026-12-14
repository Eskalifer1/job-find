import { COPY } from '@/shared/copy';
import HeartIcon from '@/shared/icons/heart.svg?react';
import { cn } from '@/shared/lib/cn';

/** Props of the details toggle. */
interface FavoriteToggleProps {
  isFavorite: boolean;
}

/**
 * The details page's save button: a heart and visible text, "Зберегти" or "Збережено". The text
 * flips with the state, so it carries the state itself; `aria-pressed` on top would announce it
 * twice and contradict the name (WCAG 4.1.2). Toggling arrives with the mutation.
 */
function FavoriteToggle({ isFavorite }: FavoriteToggleProps) {
  return (
    <button
      type="button"
      className="flex min-h-11 w-full items-center justify-center gap-2 rounded-control border border-line bg-surface py-2.5 pr-4.5 pl-4 font-semibold text-details-action text-ink hover:border-ink motion-safe:transition-colors md:w-auto"
    >
      <HeartIcon className={cn('size-6 shrink-0', isFavorite && 'fill-current text-accent')} />
      {isFavorite ? COPY.favorites.saved : COPY.favorites.save}
    </button>
  );
}

export { FavoriteToggle };
