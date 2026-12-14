import { COPY } from '@/shared/copy';

import { MessageBlock } from '../../../MessageBlock';
import { ResetFiltersLink } from '../../../ResetFiltersLink';

/** Props of the empty block. */
interface EmptyMessageProps {
  /** Runs on the reset link's click, before the navigation unmounts the block holding it. */
  onResetClick: () => void;
}

/** No vacancy matches: what happened, a hint, and a link back to the unfiltered list. */
function EmptyMessage({ onResetClick }: EmptyMessageProps) {
  return (
    <MessageBlock>
      <p className="font-semibold text-card-title">{COPY.list.emptyTitle}</p>
      <p className="text-muted">{COPY.list.emptyHint}</p>
      <ResetFiltersLink onPlainClick={onResetClick} />
    </MessageBlock>
  );
}

export { EmptyMessage };
