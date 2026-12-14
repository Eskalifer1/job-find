import type { Vacancy } from '@/api/vacancies/vacancySchema';
import { COPY } from '@/shared/copy';

const LOCATION_SEPARATOR = ' · ';

/**
 * The place of work as one line: "Київ · Віддалено", "Київ" or "Віддалено".
 * @returns `null` when the vacancy has no city and is not remote, so the card shows no row
 */
function formatLocationLine(city: Vacancy['city'], remote: boolean): string | null {
  const parts = [city?.name, remote ? COPY.card.remote : null].filter(Boolean);

  return parts.length ? parts.join(LOCATION_SEPARATOR) : null;
}

export { formatLocationLine };
