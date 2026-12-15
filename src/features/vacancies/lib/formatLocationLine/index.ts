import type { Vacancy } from '@/api/vacancies/vacancySchema';
import { COPY } from '@/shared/copy';

const LOCATION_SEPARATOR = ' · ';

function formatLocationLine(city: Vacancy['city'], remote: boolean): string | null {
  const parts = [city?.name, remote ? COPY.card.remote : null].filter(Boolean);

  return parts.length ? parts.join(LOCATION_SEPARATOR) : null;
}

export { formatLocationLine };
