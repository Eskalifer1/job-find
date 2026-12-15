import type { Vacancy } from '@/api/vacancies/vacancySchema';
import { COPY } from '@/shared/copy';
import { formatGroupedNumber } from '@/shared/lib/formatGroupedNumber';

function formatSalaryLine(salary: Vacancy['salary']): string | null {
  const from = salary?.from;
  const to = salary?.to;

  // A bound of 0 is stated, so absence is `== null`, not falsy.
  if (from != null && to != null) {
    return COPY.card.salaryRange(formatGroupedNumber(from), formatGroupedNumber(to));
  }
  if (from != null) {
    return COPY.card.salaryFrom(formatGroupedNumber(from));
  }
  if (to != null) {
    return COPY.card.salaryTo(formatGroupedNumber(to));
  }

  return null;
}

export { formatSalaryLine };
