import { Link } from 'react-router';

import { ROUTES } from '@/shared/constants/routes';
import { COPY } from '@/shared/copy';
import { cn } from '@/shared/lib/cn';

import { CARD_CLASSES } from '../../../../lib/cardClasses';
import { MessageBlock } from '../MessageBlock';

/** No vacancy matches: what happened, a hint, and a link back to the unfiltered list. */
function EmptyMessage() {
  return (
    <MessageBlock>
      <p className="font-semibold text-card-title">{COPY.list.emptyTitle}</p>
      <p className="text-muted">{COPY.list.emptyHint}</p>
      <Link
        to={ROUTES.LIST}
        className={cn(CARD_CLASSES.MESSAGE_ACTION, 'border border-line text-ink hover:border-ink')}
      >
        {COPY.list.resetFilters}
      </Link>
    </MessageBlock>
  );
}

export { EmptyMessage };
