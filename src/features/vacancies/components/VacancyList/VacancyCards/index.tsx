import type { Vacancy } from '@/api/vacancies/vacancySchema';
import { useNow } from '@/shared/hooks/useNow';

import { FavoritePlaceholderContext } from '../../../lib/FavoritePlaceholderContext';
import { VacancyCard } from '../../VacancyCard';

/** Props of the card list. */
interface VacancyCardsProps {
  items: Vacancy[];
  /** `true` while these are the previous result and the next one loads: they are dimmed. */
  isPlaceholderData: boolean;
}

/** The page of vacancies as a list of cards, all dated against the app's one clock. */
function VacancyCards({ items, isPlaceholderData }: VacancyCardsProps) {
  const now = useNow();

  return (
    <FavoritePlaceholderContext value={isPlaceholderData}>
      <ul className="flex flex-col gap-4">
        {items.map((vacancy) => (
          <li key={vacancy.id}>
            <VacancyCard vacancy={vacancy} now={now} isPlaceholderData={isPlaceholderData} />
          </li>
        ))}
      </ul>
    </FavoritePlaceholderContext>
  );
}

export { VacancyCards };
