import { useRef, useState } from 'react';

import { FilterForm } from '@/features/vacancies/components/FilterForm';
import { Pagination } from '@/features/vacancies/components/Pagination';
import { VacancyList } from '@/features/vacancies/components/VacancyList';
import { VacancyListHeading } from '@/features/vacancies/components/VacancyListHeading';
import { CITIES_STATUS, useCities } from '@/features/vacancies/hooks/useCities';
import { useVacancyFilters } from '@/features/vacancies/hooks/useVacancyFilters';
import { useVacancyList } from '@/features/vacancies/hooks/useVacancyList';
import { useVacancyListParams } from '@/features/vacancies/hooks/useVacancyListParams';
import { VacancyListActionsContext } from '@/features/vacancies/lib/VacancyListActionsContext';
import { COPY } from '@/shared/copy';
import { useFocusAfterRemoval } from '@/shared/hooks/useFocusAfterRemoval';
import { useFocusBeforeAction } from '@/shared/hooks/useFocusBeforeAction';

/**
 * The `/` route: the result count, the filters, the vacancies the URL's params ask for and their
 * pages. A reset link's plain click, the error block's retry or a page link moves focus to the
 * heading, which survives them all (no keyboard opens on a touch device); a reset also starts the
 * salary box over.
 */
function VacancyListPage() {
  const { params, isCityUnverified } = useVacancyListParams();
  const { status: citiesStatus, cities, retry: retryCities } = useCities();
  const filters = useVacancyFilters(cities);
  const { state, retry } = useVacancyList(params, { isFailureProvisional: isCityUnverified });
  const title = state.total == null ? COPY.list.title : COPY.list.count(state.total);
  const [resetNonce, setResetNonce] = useState(0);
  const resultsRef = useRef<HTMLDivElement>(null);
  const focusHandlers = useFocusAfterRemoval(() =>
    resultsRef.current?.focus({ preventScroll: true }),
  );
  const {
    targetRef: headingRef,
    runAction: resetFilters,
    focusTarget: focusHeading,
  } = useFocusBeforeAction<HTMLHeadingElement>(() => setResetNonce((nonce) => nonce + 1));

  // The router scrolls to the top once the new URL is in; focus must not scroll ahead of it.
  const changePage = () => headingRef.current?.focus({ preventScroll: true });
  const actions = {
    beforePageChange: changePage,
    beforeFiltersReset: resetFilters,
    retryList: () => {
      focusHeading();
      retry();
    },
  };

  return (
    <VacancyListActionsContext value={actions}>
      <div className="flex flex-col gap-6">
        <title>{title}</title>
        <VacancyListHeading text={title} headingRef={headingRef} showReset={filters.hasFilters} />
        <FilterForm
          filters={filters}
          resetNonce={resetNonce}
          cities={cities}
          onCitiesRetry={citiesStatus === CITIES_STATUS.ERROR ? retryCities : undefined}
        />
        <div
          {...focusHandlers}
          ref={resultsRef}
          tabIndex={-1}
          className="flex flex-col gap-6 rounded-control"
        >
          <VacancyList state={state} />
          <Pagination state={state} />
        </div>
      </div>
    </VacancyListActionsContext>
  );
}

export { VacancyListPage };
