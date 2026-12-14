import { useHasMounted } from '@/shared/hooks/useHasMounted';

import { VACANCY_LIST_STATUS, type VacancyListState } from '../../lib/vacancyListState';
import { ListMessage } from './ListMessage';
import { SkeletonList } from './SkeletonList';
import { VacancyCards } from './VacancyCards';

/** Props of the list region. */
interface VacancyListProps {
  state: VacancyListState;
  /** Runs on the error block's retry button; the page moves focus, since the button unmounts as the list changes. */
  onRetry: () => void;
  /** Runs on a plain click of the empty block's reset link, before it navigates; the page moves focus to the heading. */
  onFiltersReset: () => void;
  /** Runs on a plain click of the out of range block's first page link, before it navigates. */
  onPageChange: () => void;
}

/**
 * The list region in every state it can be in: skeleton cards on first load, the cards (dimmed
 * while the previous page stays on screen), the empty and out of range blocks and the error block
 * with its retry.
 */
function VacancyList({ state, onRetry, onFiltersReset, onPageChange }: VacancyListProps) {
  // Empty at first mount, so the text that follows is a change a screen reader announces.
  const hasMounted = useHasMounted();
  const isBusy = state.status === VACANCY_LIST_STATUS.LOADING || state.isPlaceholderData;

  return (
    <div>
      <div aria-busy={isBusy}>
        {state.status === VACANCY_LIST_STATUS.LOADING ? <SkeletonList /> : null}
        {state.status === VACANCY_LIST_STATUS.READY ? (
          <VacancyCards items={state.items} isPlaceholderData={state.isPlaceholderData} />
        ) : null}
      </div>
      {/* Outside the busy region, which a screen reader may hold back; mounted in every state. */}
      <div role="status">
        {hasMounted ? (
          <ListMessage
            state={state}
            onRetry={onRetry}
            onResetClick={onFiltersReset}
            onPageChange={onPageChange}
          />
        ) : null}
      </div>
    </div>
  );
}

export { VacancyList };
