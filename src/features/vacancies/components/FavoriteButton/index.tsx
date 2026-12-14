import { COPY } from '@/shared/copy';
import HeartIcon from '@/shared/icons/heart.svg?react';
import { cn } from '@/shared/lib/cn';

/** Props of the card heart. */
interface FavoriteButtonProps {
  /** The vacancy's title; it makes the button's name specific to its card. */
  title: string;
  isFavorite: boolean;
}

/** The heart on a vacancy card. It shows the saved state; toggling it arrives with the mutation. */
function FavoriteButton({ title, isFavorite }: FavoriteButtonProps) {
  return (
    <button
      type="button"
      aria-pressed={isFavorite}
      aria-label={COPY.favorites.saveVacancy(title)}
      className={cn(
        'relative z-10 flex size-11 items-center justify-center rounded-full hover:bg-accent-soft motion-safe:transition-colors',
        isFavorite ? 'text-accent' : 'text-ink',
      )}
    >
      <HeartIcon className={cn('size-6', isFavorite && 'fill-current')} />
    </button>
  );
}

export { FavoriteButton };
