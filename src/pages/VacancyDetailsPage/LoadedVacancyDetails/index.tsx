import { VacancyDetails } from '@/features/vacancies/components/VacancyDetails';
import { useVacancyDetail } from '@/features/vacancies/hooks/useVacancyDetail';
import {
  VACANCY_DETAIL_STATUS,
  type VacancyDetailState,
} from '@/features/vacancies/lib/vacancyDetailState';
import { COPY } from '@/shared/copy';
import { assertNever } from '@/shared/lib/assertNever';

/** Props of the loaded details. */
interface LoadedVacancyDetailsProps {
  /** A valid vacancy id; the page checks the route param before this renders. */
  id: number;
}

function tabTitle(state: VacancyDetailState): string | null {
  switch (state.status) {
    case VACANCY_DETAIL_STATUS.LOADING:
      return COPY.details.loading;
    case VACANCY_DETAIL_STATUS.ERROR:
      return COPY.error.title;
    case VACANCY_DETAIL_STATUS.NOT_FOUND:
      // The shared not-found page supplies its own title.
      return null;
    case VACANCY_DETAIL_STATUS.READY:
      return state.vacancy.title;
    default:
      return assertNever(state);
  }
}

/** Reads the vacancy and draws it under its own tab title, or the not-found page when it is missing. */
function LoadedVacancyDetails({ id }: LoadedVacancyDetailsProps) {
  const { state, retry } = useVacancyDetail(id);
  const title = tabTitle(state);

  return (
    <>
      {title ? <title>{title}</title> : null}
      <VacancyDetails state={state} onRetry={retry} />
    </>
  );
}

export { LoadedVacancyDetails };
