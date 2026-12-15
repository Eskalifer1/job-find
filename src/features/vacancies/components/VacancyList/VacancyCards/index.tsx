import type { Vacancy } from '@/api/vacancies/vacancySchema';
import { useNow } from '@/shared/hooks/useNow';

import { VacancyCard } from '../../VacancyCard';

interface VacancyCardsProps {
  items: Vacancy[];
}

function VacancyCards({ items }: VacancyCardsProps) {
  const now = useNow();

  return (
    <ul className="flex flex-col gap-4">
      {items.map((vacancy) => (
        <li key={vacancy.id}>
          <VacancyCard vacancy={vacancy} now={now} />
        </li>
      ))}
    </ul>
  );
}

export { VacancyCards };
