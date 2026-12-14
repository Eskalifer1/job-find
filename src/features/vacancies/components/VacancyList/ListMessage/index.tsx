import { COPY } from '@/shared/copy';
import { assertNever } from '@/shared/lib/assertNever';

import { VACANCY_LIST_STATUS, type VacancyListState } from '../../../lib/vacancyListState';
import { EmptyMessage } from './EmptyMessage';
import { ErrorMessage } from './ErrorMessage';

/** Props of the message below the list. */
interface ListMessageProps {
  state: VacancyListState;
  onRetry: () => void;
  /** Runs when the empty block's reset link is used, before it navigates away. */
  onResetClick: () => void;
}

/**
 * The empty and error blocks, and the text a screen reader gets in the other states: the loading
 * note (also while a new result loads over the old one), then the result count once ready, so every
 * filter change that returns a list is announced.
 */
function ListMessage({ state, onRetry, onResetClick }: ListMessageProps) {
  switch (state.status) {
    case VACANCY_LIST_STATUS.LOADING:
      return <p className="sr-only">{COPY.list.loading}</p>;
    case VACANCY_LIST_STATUS.READY:
      // While the next result loads over this one, say so: a new result with the same total then still changes the text.
      return (
        <p className="sr-only">
          {state.isPlaceholderData ? COPY.list.loading : COPY.list.count(state.total)}
        </p>
      );
    case VACANCY_LIST_STATUS.EMPTY:
      // While the next result loads over the empty one, say so: the block then reappears as a change a screen reader announces.
      return state.isPlaceholderData ? (
        <p className="sr-only">{COPY.list.loading}</p>
      ) : (
        <EmptyMessage onResetClick={onResetClick} />
      );
    case VACANCY_LIST_STATUS.ERROR:
      return <ErrorMessage onRetry={onRetry} />;
    default:
      return assertNever(state);
  }
}

export { ListMessage };
