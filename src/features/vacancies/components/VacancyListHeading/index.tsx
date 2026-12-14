import { COPY } from '@/shared/copy';

import { VACANCY_LIST_STATUS, type VacancyListState } from '../../lib/vacancyListState';

/** Props of the list heading. */
interface VacancyListHeadingProps {
  state: VacancyListState;
}

/** The page's `<h1>`: the result count once there is one to show, the list's name otherwise. */
function VacancyListHeading({ state }: VacancyListHeadingProps) {
  const text =
    state.status === VACANCY_LIST_STATUS.READY ? COPY.list.count(state.total) : COPY.list.title;

  return <h1 className="font-semibold text-page-title">{text}</h1>;
}

export { VacancyListHeading };
