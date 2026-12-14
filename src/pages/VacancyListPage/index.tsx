import { VacancyList } from '@/features/vacancies/components/VacancyList';
import { VacancyListHeading } from '@/features/vacancies/components/VacancyListHeading';
import { useVacancyList } from '@/features/vacancies/hooks/useVacancyList';
import { COPY } from '@/shared/copy';

/** The `/` route: the result count and the first page of vacancies. */
function VacancyListPage() {
  const { state, retry } = useVacancyList();

  return (
    <div className="flex flex-col gap-6">
      <title>{COPY.list.title}</title>
      <VacancyListHeading state={state} />
      <VacancyList state={state} onRetry={retry} />
    </div>
  );
}

export { VacancyListPage };
