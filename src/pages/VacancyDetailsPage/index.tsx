import { useParams } from 'react-router';

import { VacancyNotFound } from '@/features/vacancies/components/VacancyNotFound';
import { parseVacancyId } from '@/features/vacancies/lib/parseVacancyId';

import { LoadedVacancyDetails } from './LoadedVacancyDetails';

function VacancyDetailsPage() {
  const vacancyId = parseVacancyId(useParams().id);

  return !vacancyId ? <VacancyNotFound /> : <LoadedVacancyDetails id={vacancyId} />;
}

export { VacancyDetailsPage };
