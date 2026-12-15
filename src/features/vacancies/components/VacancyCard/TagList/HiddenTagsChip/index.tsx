import { COPY } from '@/shared/copy';

import { CARD_CLASSES } from '../../../../lib/cardClasses';
import { TagChip } from '../../../TagChip';

interface HiddenTagsChipProps {
  hiddenTags: string[];
}

/** A screen reader hears the hidden tags' names. */
function HiddenTagsChip({ hiddenTags }: HiddenTagsChipProps) {
  const names = hiddenTags.join(', ');

  return (
    <TagChip className={CARD_CLASSES.TAG_IN_ROW}>
      <span aria-hidden="true" title={names}>
        +{hiddenTags.length}
      </span>
      <span className="sr-only">{COPY.card.hiddenTags(names)}</span>
    </TagChip>
  );
}

export { HiddenTagsChip };
