import { COPY } from '@/shared/copy';
import { assertNever } from '@/shared/lib/assertNever';

import { VACANCY_LIST_STATUS, type VacancyListState } from '../../../lib/vacancyListState';
import { EmptyMessage } from './EmptyMessage';
import { ErrorMessage } from './ErrorMessage';
import { OutOfRangeMessage } from './OutOfRangeMessage';

interface ListMessageProps {
  state: VacancyListState;
}

/**
 * A screen reader hears the loading note, then the result count once ready, so every filter
 * change that returns a list is announced.
 */
function ListMessage({ state }: ListMessageProps) {
  switch (state.status) {
    case VACANCY_LIST_STATUS.LOADING:
      return <p className="sr-only">{COPY.list.loading}</p>;
    case VACANCY_LIST_STATUS.READY:
      return <p className="sr-only">{COPY.list.count(state.total)}</p>;
    case VACANCY_LIST_STATUS.EMPTY:
      return <EmptyMessage />;
    case VACANCY_LIST_STATUS.OUT_OF_RANGE:
      return <OutOfRangeMessage />;
    case VACANCY_LIST_STATUS.ERROR:
      return <ErrorMessage />;
    default:
      return assertNever(state);
  }
}

export { ListMessage };
