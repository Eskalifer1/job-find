import type { Vacancy } from '@/api/vacancies/vacancySchema';
import { DIMMED } from '@/shared/constants/dimmed';
import { COPY } from '@/shared/copy';
import HeartIcon from '@/shared/icons/heart.svg?react';
import { cn } from '@/shared/lib/cn';

import { useFavoritePlaceholder } from '../../hooks/useFavoritePlaceholder';
import { useToggleFavorite } from '../../hooks/useToggleFavorite';

/** Props of the details toggle. */
interface FavoriteToggleProps {
  id: Vacancy['id'];
  isFavorite: boolean;
}

/**
 * The details page's save button: a heart and visible text, "Зберегти" or "Збережено". The text
 * flips with the state, so it carries the state itself; `aria-pressed` on top would announce it
 * twice and contradict the name (WCAG 4.1.2). While the request is in flight the text stays as it
 * was and the button is disabled and `aria-busy`, as every other button for the vacancy is.
 */
function FavoriteToggle({ id, isFavorite }: FavoriteToggleProps) {
  const isPlaceholderData = useFavoritePlaceholder();
  const { isPending, setFavorite } = useToggleFavorite(id);
  const isDisabled = isPending || isPlaceholderData;

  return (
    <button
      type="button"
      aria-busy={isPending}
      aria-disabled={isDisabled || undefined}
      tabIndex={isPlaceholderData ? -1 : undefined}
      onClick={() => {
        if (!isDisabled) {
          setFavorite(!isFavorite);
        }
      }}
      className={cn(
        'flex min-h-11 w-full items-center justify-center gap-2 rounded-control border border-line bg-surface py-2.5 pr-4.5 pl-4 font-semibold text-details-action text-ink motion-safe:transition-colors md:w-auto',
        !isDisabled && 'hover:border-ink',
        isDisabled && DIMMED,
      )}
    >
      <HeartIcon className={cn('size-6 shrink-0', isFavorite && 'fill-current text-accent')} />
      {isFavorite ? COPY.favorites.saved : COPY.favorites.save}
    </button>
  );
}

export { FavoriteToggle };
