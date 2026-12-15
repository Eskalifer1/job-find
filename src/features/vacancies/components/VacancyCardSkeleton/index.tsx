import { cn } from '@/shared/lib/cn';

import { CARD_CLASSES } from '../../lib/cardClasses';
import { Skeleton } from '../Skeleton';

/** A card-shaped placeholder shown while a list that is not cached loads. Decorative, so it carries no text. */
function VacancyCardSkeleton() {
  return (
    <div
      className={cn('flex items-start gap-3 md:gap-4', CARD_CLASSES.SURFACE, CARD_CLASSES.PADDING)}
    >
      <Skeleton className={CARD_CLASSES.LOGO_BOX} />
      <div className="flex min-w-0 flex-1 flex-col gap-3">
        <Skeleton className="h-5 w-3/4 rounded-full" />
        <Skeleton className="h-4 w-1/3 rounded-full" />
        <Skeleton className="h-4 w-1/2 rounded-full" />
      </div>
    </div>
  );
}

export { VacancyCardSkeleton };
