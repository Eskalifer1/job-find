import type { Vacancy } from '@/api/vacancies/vacancySchema';
import { DIMMED } from '@/shared/constants/dimmed';
import { useNow } from '@/shared/hooks/useNow';
import { cn } from '@/shared/lib/cn';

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
      <ul
        className={cn(
          'flex flex-col gap-4 motion-safe:transition-opacity',
          isPlaceholderData && DIMMED,
        )}
      >
        {items.map((vacancy) => (
          <li key={vacancy.id}>
            <VacancyCard vacancy={vacancy} now={now} />
          </li>
        ))}
      </ul>
    </FavoritePlaceholderContext>
  );
}

export { VacancyCards };
