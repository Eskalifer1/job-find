import { FIRST_PAGE } from '@/api/vacancies/listParams';
import { COPY } from '@/shared/copy';
import { cn } from '@/shared/lib/cn';

import { ACTION_CLASSES } from '../../../../lib/actionClasses';
import { MessageBlock } from '../../../MessageBlock';
import { PageLink } from '../../../PageLink';

/** Props of the block for a page past the last. */
interface OutOfRangeMessageProps {
  /** Runs on the link's plain click, before the navigation unmounts the block holding it. */
  onPageChange: () => void;
}

/** The URL asks for a page the matches do not reach: what happened and a link to the first one. */
function OutOfRangeMessage({ onPageChange }: OutOfRangeMessageProps) {
  return (
    <MessageBlock>
      <p className="font-semibold text-card-title">{COPY.list.pageOutOfRange}</p>
      <PageLink
        page={FIRST_PAGE}
        onPageChange={onPageChange}
        className={cn(ACTION_CLASSES.BASE, ACTION_CLASSES.SECONDARY)}
      >
        {COPY.list.firstPage}
      </PageLink>
    </MessageBlock>
  );
}

export { OutOfRangeMessage };
