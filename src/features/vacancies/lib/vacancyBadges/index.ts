import type { Vacancy } from '@/api/vacancies/vacancySchema';
import { COPY } from '@/shared/copy';

/** The vacancy flags that draw a badge. */
type VacancyBadgeFlag = Extract<keyof Vacancy, 'isHot' | 'isClosed'>;

/** What a flag draws: its label and its colors. */
interface VacancyBadge {
  label: string;
  /** Background and text color. */
  className: string;
}

/** The badge each flag draws; a flag added to `VacancyBadgeFlag` fails `tsc` until it has one. */
const VACANCY_BADGES = {
  isHot: { label: COPY.card.hot, className: 'bg-hot-soft text-hot' },
  isClosed: { label: COPY.card.closed, className: 'bg-closed-soft text-closed' },
} as const satisfies Record<VacancyBadgeFlag, VacancyBadge>;

export { VACANCY_BADGES };
