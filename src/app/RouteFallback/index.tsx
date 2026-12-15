import { BackToListLink } from '@/features/vacancies/components/BackToListLink';
import { VacancyDetailsSkeleton } from '@/features/vacancies/components/VacancyDetailsSkeleton';
import { COPY } from '@/shared/copy';
import { useHasMounted } from '@/shared/hooks/useHasMounted';

import { useFallbackFocus } from './hooks/useFallbackFocus';

/**
 * What the details route draws in its `<Outlet />` while its chunk loads on a direct visit (the
 * route's `HydrateFallback`; the shell around it renders as usual). It has the page's own layout:
 * back link, skeleton and status text, so nothing moves when the page arrives.
 */
function RouteFallback() {
  // Empty at first mount, so the text that follows is a change a screen reader announces.
  const hasMounted = useHasMounted();
  const fallbackRef = useFallbackFocus();

  return (
    <div ref={fallbackRef} className="flex flex-col gap-4 md:gap-6">
      <title>{COPY.details.loading}</title>
      <BackToListLink />
      <div aria-busy="true">
        <VacancyDetailsSkeleton />
      </div>
      <div role="status">
        {hasMounted ? <span className="sr-only">{COPY.details.loading}</span> : null}
      </div>
    </div>
  );
}

export { RouteFallback };
