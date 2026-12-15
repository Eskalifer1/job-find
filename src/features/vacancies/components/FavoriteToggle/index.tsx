import type { Vacancy } from '@/api/vacancies/vacancySchema';
import { COPY } from '@/shared/copy';
import HeartIcon from '@/shared/icons/heart.svg?react';
import { cn } from '@/shared/lib/cn';

import { useToggleFavorite } from '../../hooks/useToggleFavorite';

/** Props of the details toggle. */
interface FavoriteToggleProps {
  id: Vacancy['id'];
  isFavorite: boolean;
}

/**
 * The details page's save button: a heart and visible text, "Зберегти" or "Збережено". The text
 * flips with the state, so it carries the state itself; `aria-pressed` on top would announce it
 * twice and contradict the name (WCAG 4.1.2). A click flips the text at once, as in every other
 * button for the vacancy; the button stays enabled, so the last click wins.
 */
function FavoriteToggle({ id, isFavorite }: FavoriteToggleProps) {
  const { isFavorite: isSaved, toggle } = useToggleFavorite(id, isFavorite);

  return (
    <button
      type="button"
      onClick={toggle}
      className="flex min-h-11 w-full items-center justify-center gap-2 rounded-control border border-line bg-surface py-2.5 pr-4.5 pl-4 font-semibold text-details-action text-ink motion-safe:transition-colors hover:border-ink md:w-auto"
    >
      <HeartIcon className={cn('size-6 shrink-0', isSaved && 'fill-current text-accent')} />
      {isSaved ? COPY.favorites.saved : COPY.favorites.save}
    </button>
  );
}

export { FavoriteToggle };
