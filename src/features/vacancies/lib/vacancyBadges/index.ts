import type { Vacancy } from '@/api/vacancies/vacancySchema';
import { COPY } from '@/shared/copy';

type VacancyBadgeFlag = Extract<keyof Vacancy, 'isHot' | 'isClosed'>;

interface VacancyBadge {
  label: string;
  className: string;
}

const VACANCY_BADGES = {
  isHot: { label: COPY.card.hot, className: 'bg-hot-soft text-hot' },
  isClosed: { label: COPY.card.closed, className: 'bg-closed-soft text-closed' },
} as const satisfies Record<VacancyBadgeFlag, VacancyBadge>;

export { VACANCY_BADGES };
