import { useState } from 'react';

import { FilterForm } from '@/features/vacancies/components/FilterForm';
import { VacancyList } from '@/features/vacancies/components/VacancyList';
import { VacancyListHeading } from '@/features/vacancies/components/VacancyListHeading';
import { CITIES_STATUS, useCities } from '@/features/vacancies/hooks/useCities';
import { useVacancyFilters } from '@/features/vacancies/hooks/useVacancyFilters';
import { useVacancyList } from '@/features/vacancies/hooks/useVacancyList';
import { useVacancyListParams } from '@/features/vacancies/hooks/useVacancyListParams';
import { COPY } from '@/shared/copy';
import { useFocusBeforeAction } from '@/shared/hooks/useFocusBeforeAction';

/**
 * The `/` route: the result count, the filters and the vacancies the URL's params ask for. A
 * reset link's plain click or the error block's retry moves focus to the heading, which survives
 * both (no keyboard opens on a touch device); a reset also starts the salary box over.
 */
function VacancyListPage() {
  const { params, isWaitingForCities } = useVacancyListParams();
  const { status: citiesStatus, cities, retry: retryCities } = useCities();
  const filters = useVacancyFilters(cities);
  const { state, retry } = useVacancyList(params, { enabled: !isWaitingForCities });
  const [resetNonce, setResetNonce] = useState(0);
  const {
    targetRef: headingRef,
    runAction: resetFilters,
    focusTarget: focusHeading,
  } = useFocusBeforeAction<HTMLHeadingElement>(() => setResetNonce((nonce) => nonce + 1));

  return (
    <div className="flex flex-col gap-6">
      <title>{COPY.list.title}</title>
      <VacancyListHeading
        state={state}
        headingRef={headingRef}
        showReset={filters.hasFilters}
        onResetClick={resetFilters}
      />
      <FilterForm
        filters={filters}
        resetNonce={resetNonce}
        cities={cities}
        onCitiesRetry={citiesStatus === CITIES_STATUS.ERROR ? retryCities : undefined}
      />
      <VacancyList
        state={state}
        onRetry={() => {
          focusHeading();
          retry();
        }}
        onFiltersReset={resetFilters}
      />
    </div>
  );
}

export { VacancyListPage };
