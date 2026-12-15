import type { Vacancy } from '@/api/vacancies/vacancySchema';
import { DIMMED } from '@/shared/constants/dimmed';
import { COPY } from '@/shared/copy';
import HeartIcon from '@/shared/icons/heart.svg?react';
import { cn } from '@/shared/lib/cn';

import { useFavoritePlaceholder } from '../../hooks/useFavoritePlaceholder';
import { useToggleFavorite } from '../../hooks/useToggleFavorite';

/** Props of the card heart. */
interface FavoriteButtonProps {
  id: Vacancy['id'];
  /** The vacancy's title; it makes the button's name specific to its card. */
  title: string;
  isFavorite: boolean;
}

/**
 * The heart on a vacancy card. A click saves or removes the vacancy; the heart keeps its state,
 * disabled and `aria-busy`, until the request answers, as does every other button for the vacancy.
 */
function FavoriteButton({ id, title, isFavorite }: FavoriteButtonProps) {
  const isPlaceholderData = useFavoritePlaceholder();
  const { isPending, setFavorite } = useToggleFavorite(id);
  const isDisabled = isPending || isPlaceholderData;

  return (
    <button
      type="button"
      aria-pressed={isFavorite}
      aria-label={COPY.favorites.saveVacancy(title)}
      aria-busy={isPending}
      aria-disabled={isDisabled || undefined}
      tabIndex={isPlaceholderData ? -1 : undefined}
      onClick={() => {
        if (!isDisabled) {
          setFavorite(!isFavorite);
        }
      }}
      className={cn(
        'relative z-10 flex size-11 items-center justify-center rounded-full motion-safe:transition-colors',
        isFavorite ? 'text-accent' : 'text-ink',
        !isDisabled && 'hover:bg-accent-soft',
        isPending && !isPlaceholderData && DIMMED,
      )}
    >
      <HeartIcon className={cn('size-6', isFavorite && 'fill-current')} />
    </button>
  );
}

export { FavoriteButton };
