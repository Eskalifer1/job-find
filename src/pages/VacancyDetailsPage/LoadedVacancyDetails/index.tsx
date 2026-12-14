import { VacancyDetails } from '@/features/vacancies/components/VacancyDetails';
import { VacancyNotFound } from '@/features/vacancies/components/VacancyNotFound';
import { useVacancyDetail } from '@/features/vacancies/hooks/useVacancyDetail';
import {
  type ShownVacancyDetailState,
  VACANCY_DETAIL_STATUS,
} from '@/features/vacancies/lib/vacancyDetailState';
import { COPY } from '@/shared/copy';
import { assertNever } from '@/shared/lib/assertNever';

/** Props of the loaded details. */
interface LoadedVacancyDetailsProps {
  /** A valid vacancy id; the page checks the route param before this renders. */
  id: number;
}

function tabTitle(state: ShownVacancyDetailState): string {
  switch (state.status) {
    case VACANCY_DETAIL_STATUS.LOADING:
      return COPY.details.loading;
    case VACANCY_DETAIL_STATUS.ERROR:
      return COPY.error.title;
    case VACANCY_DETAIL_STATUS.READY:
      return state.vacancy.title;
    default:
      return assertNever(state);
  }
}

/** Reads the vacancy and draws it under its own tab title, or the not-found page when it is missing. */
function LoadedVacancyDetails({ id }: LoadedVacancyDetailsProps) {
  const { state, retry } = useVacancyDetail(id);

  if (state.status === VACANCY_DETAIL_STATUS.NOT_FOUND) {
    return <VacancyNotFound />;
  }

  return (
    <>
      <title>{tabTitle(state)}</title>
      <VacancyDetails state={state} onRetry={retry} />
    </>
  );
}

export { LoadedVacancyDetails };
