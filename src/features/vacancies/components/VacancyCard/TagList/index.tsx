import { useRef } from 'react';

import { COPY } from '@/shared/copy';
import { useVisibleItemCount } from '@/shared/hooks/useVisibleItemCount';

import { CARD_CLASSES } from '../../../lib/cardClasses';
import { keyByOccurrence } from '../../../lib/keyByOccurrence';
import { TagChip } from '../../TagChip';
import { HiddenTagsChip } from './HiddenTagsChip';

// What the "+N" chip takes at the end of the line: its padding and text, and the gap before it.
// The row publishes it as `--chip-width`, which `TagChip` leaves free in the first tag. Inline
// `style` is banned and a class cannot read this constant, so the class below spells it too:
// the two stay equal.
const CHIP_WIDTH_PX = 52;

/** Props of the tag row. */
interface TagListProps {
  tags: string[];
}

/**
 * A vacancy's tags on one line. Every tag renders first, `useVisibleItemCount` measures the row,
 * and the tags that do not fit give way to a "+N" chip.
 */
function TagList({ tags }: TagListProps) {
  const listRef = useRef<HTMLUListElement>(null);
  const visibleCount = useVisibleItemCount(listRef, tags, CHIP_WIDTH_PX);
  const visibleTags = keyByOccurrence(tags.slice(0, visibleCount));
  const hiddenTags = tags.slice(visibleCount);

  return (
    <ul
      ref={listRef}
      aria-label={COPY.card.tags}
      data-overflow={hiddenTags.length ? '' : undefined}
      className="group flex min-w-0 gap-2 overflow-hidden [--chip-width:52px]"
    >
      {visibleTags.map(({ key, text }) => (
        <TagChip key={key} className={CARD_CLASSES.TAG_IN_ROW}>
          {text}
        </TagChip>
      ))}
      {hiddenTags.length ? <HiddenTagsChip hiddenTags={hiddenTags} /> : null}
    </ul>
  );
}

export { TagList };
