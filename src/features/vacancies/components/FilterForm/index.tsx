import { type SubmitEvent, useState } from 'react';

import type { City } from '@/api/cities/citySchema';
import { COPY } from '@/shared/copy';
import { useFocusBeforeAction } from '@/shared/hooks/useFocusBeforeAction';

import type { VacancyFilters } from '../../hooks/useVacancyFilters';
import { CitiesFailure } from './CitiesFailure';
import { CitySelect } from './CitySelect';
import { FilterActions } from './FilterActions';
import { SalaryField } from './SalaryField';
import { SearchField } from './SearchField';

const SALARY_FIELD_NAME = 'salaryFrom';

/** Props of the filter form. */
interface FilterFormProps {
  /** The form's URL state, from `useVacancyFilters`. */
  filters: VacancyFilters;
  /** Changes when the page resets the filters: the salary box, which the URL cannot re-seed when it had no salary, starts over. */
  resetNonce?: number;
  /** The cities to choose from; empty while they load. */
  cities?: City[] | undefined;
  /** Set only while the cities request has failed: shows the failure line, whose retry button calls it. */
  onCitiesRetry?: (() => void) | undefined;
}

/**
 * The list's filters: search, city, salary, remote. Search, city and remote apply as they change
 * (search after a pause); the salary applies with "Знайти" or Enter, which also applies a search
 * still waiting. Stacked below `sm:`, a 2x2 grid to `lg:`, one row from it.
 */
function FilterForm({ filters, resetNonce = 0, cities, onCitiesRetry }: FilterFormProps) {
  const [hasRetriedCities, setHasRetriedCities] = useState(false);
  // The failure line, retry button included, goes once the cities load; focus moves to the city select.
  const { targetRef: cityRef, runAction: retryCities } = useFocusBeforeAction<HTMLSelectElement>(
    () => {
      setHasRetriedCities(true);
      onCitiesRetry?.();
    },
  );
  const citiesRetryStatus = hasRetriedCities
    ? cities
      ? COPY.filters.citiesLoaded
      : COPY.filters.citiesLoading
    : undefined;

  const handleSubmit = (event: SubmitEvent<HTMLFormElement>): void => {
    event.preventDefault();
    const salary = new FormData(event.currentTarget).get(SALARY_FIELD_NAME);

    filters.submit(typeof salary === 'string' ? salary : '');
  };

  return (
    <div>
      <form
        aria-label={COPY.filters.formLabel}
        onSubmit={handleSubmit}
        className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:flex lg:items-center"
      >
        <SearchField
          value={filters.searchText}
          onChange={filters.changeSearch}
          onClear={() => filters.changeSearch('')}
          className="lg:min-w-48 lg:flex-1"
        />
        <CitySelect
          cities={cities ?? []}
          value={filters.city}
          onChange={filters.changeCity}
          selectRef={cityRef}
          className="lg:w-50 lg:shrink-0"
        />
        <SalaryField
          initialDigits={String(filters.committedSalaryFrom ?? '')}
          resetNonce={resetNonce}
          name={SALARY_FIELD_NAME}
          className="lg:w-50 lg:shrink-0"
        />
        <FilterActions
          remote={filters.remote}
          onRemoteChange={filters.changeRemote}
          className="lg:shrink-0"
        />
      </form>
      <CitiesFailure
        onRetry={onCitiesRetry ? retryCities : undefined}
        retryStatus={citiesRetryStatus}
      />
    </div>
  );
}

export { FilterForm };
