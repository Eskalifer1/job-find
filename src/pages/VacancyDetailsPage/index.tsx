import { useParams } from 'react-router';

import { VacancyNotFound } from '@/features/vacancies/components/VacancyNotFound';
import { parseVacancyId } from '@/features/vacancies/lib/parseVacancyId';

import { LoadedVacancyDetails } from './LoadedVacancyDetails';

/**
 * The `/vacancies/:id` route. An id that is not a positive integer is not a vacancy: the
 * not-found page shows without a request.
 */
function VacancyDetailsPage() {
  const vacancyId = parseVacancyId(useParams().id);

  return !vacancyId ? <VacancyNotFound /> : <LoadedVacancyDetails id={vacancyId} />;
}

export { VacancyDetailsPage };
