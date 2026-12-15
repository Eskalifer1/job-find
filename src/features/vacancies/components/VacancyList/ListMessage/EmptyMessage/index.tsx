import { COPY } from '@/shared/copy';

import { MessageBlock } from '../../../MessageBlock';
import { ResetFiltersLink } from '../../../ResetFiltersLink';

function EmptyMessage() {
  return (
    <MessageBlock>
      <p className="font-semibold text-card-title">{COPY.list.emptyTitle}</p>
      <p className="text-muted">{COPY.list.emptyHint}</p>
      <ResetFiltersLink />
    </MessageBlock>
  );
}

export { EmptyMessage };
