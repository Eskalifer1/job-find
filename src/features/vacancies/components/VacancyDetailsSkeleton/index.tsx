import { cn } from '@/shared/lib/cn';

import { CARD_CLASSES } from '../../lib/cardClasses';
import { LOGO_SIZES } from '../../lib/logoSizes';
import { Skeleton } from '../Skeleton';

/** A details-card-shaped placeholder for the first load. Decorative, so it carries no text. */
function VacancyDetailsSkeleton() {
  return (
    <div
      aria-hidden="true"
      className={cn('flex flex-col gap-5 p-5 md:gap-6 md:p-8', CARD_CLASSES.SURFACE)}
    >
      <div className="flex gap-4">
        <Skeleton className={LOGO_SIZES.details.box} />
        <div className="flex min-w-0 flex-1 flex-col gap-2">
          <Skeleton className="h-7 w-3/4 rounded-full" />
          <Skeleton className="h-5 w-1/3 rounded-full" />
        </div>
      </div>
      <hr className="border-divider" />
      <div className="flex flex-col gap-4 md:flex-row md:gap-12">
        <Skeleton className="h-10 w-32 rounded-full" />
        <Skeleton className="h-10 w-40 rounded-full" />
        <Skeleton className="h-10 w-36 rounded-full" />
      </div>
      <div className="flex flex-col gap-3">
        <Skeleton className="h-4 w-full rounded-full" />
        <Skeleton className="h-4 w-11/12 rounded-full" />
        <Skeleton className="h-4 w-2/3 rounded-full" />
      </div>
    </div>
  );
}

export { VacancyDetailsSkeleton };
