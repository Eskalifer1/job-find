import { useRef } from 'react';

import { COPY } from '@/shared/copy';
import { useVisibleItemCount } from '@/shared/hooks/useVisibleItemCount';

import { CARD_CLASSES } from '../../../lib/cardClasses';
import { keyByOccurrence } from '../../../lib/keyByOccurrence';
import { TagChip } from '../../TagChip';
import { HiddenTagsChip } from './HiddenTagsChip';

// The "+N" chip's width plus the gap before it, published as `--chip-width`. A class cannot read
// this constant and inline `style` is banned, so the class below repeats it: keep the two equal.
const CHIP_WIDTH_PX = 52;

interface TagListProps {
  tags: string[];
}

/** Every tag renders first so the row can be measured; tags that do not fit become a "+N" chip. */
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
