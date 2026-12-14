import { COPY } from '@/shared/copy';

import { CARD_CLASSES } from '../../../../lib/cardClasses';
import { TagChip } from '../../../TagChip';

/** Props of the "+N" chip. */
interface HiddenTagsChipProps {
  /** The tags the row had no room for, in order. */
  hiddenTags: string[];
}

/** The "+N" pill standing in for the tags that do not fit; a screen reader hears their names. */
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
