import type { Vacancy } from '@/api/vacancies/vacancySchema';
import { COPY } from '@/shared/copy';
import HeartIcon from '@/shared/icons/heart.svg?react';
import { cn } from '@/shared/lib/cn';

import { useToggleFavorite } from '../../hooks/useToggleFavorite';

/** Props of the card heart. */
interface FavoriteButtonProps {
  id: Vacancy['id'];
  /** The vacancy's title; it makes the button's name specific to its card. */
  title: string;
  isFavorite: boolean;
}

/**
 * The heart on a vacancy card. A click saves or removes the vacancy and the heart flips at once,
 * as does every other button for the vacancy; it stays enabled, so the last click wins.
 */
function FavoriteButton({ id, title, isFavorite }: FavoriteButtonProps) {
  const { isFavorite: isSaved, toggle } = useToggleFavorite(id, isFavorite);

  return (
    <button
      type="button"
      aria-pressed={isSaved}
      aria-label={COPY.favorites.saveVacancy(title)}
      onClick={toggle}
      className={cn(
        'relative z-10 flex size-11 items-center justify-center rounded-full motion-safe:transition-colors hover:bg-accent-soft',
        isSaved ? 'text-accent' : 'text-ink',
      )}
    >
      <HeartIcon className={cn('size-6', isSaved && 'fill-current')} />
    </button>
  );
}

export { FavoriteButton };
