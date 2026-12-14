import { COPY } from '@/shared/copy';
import { assertNever } from '@/shared/lib/assertNever';

import { VACANCY_LIST_STATUS, type VacancyListState } from '../../../lib/vacancyListState';
import { EmptyMessage } from './EmptyMessage';
import { ErrorMessage } from './ErrorMessage';

/** Props of the message below the list. */
interface ListMessageProps {
  state: VacancyListState;
  onRetry: () => void;
}

/** The empty and error blocks, and the loading note a screen reader gets; nothing once ready. */
function ListMessage({ state, onRetry }: ListMessageProps) {
  switch (state.status) {
    case VACANCY_LIST_STATUS.LOADING:
      return <p className="sr-only">{COPY.list.loading}</p>;
    case VACANCY_LIST_STATUS.READY:
      return null;
    case VACANCY_LIST_STATUS.EMPTY:
      return <EmptyMessage />;
    case VACANCY_LIST_STATUS.ERROR:
      return <ErrorMessage onRetry={onRetry} />;
    default:
      return assertNever(state);
  }
}

export { ListMessage };
