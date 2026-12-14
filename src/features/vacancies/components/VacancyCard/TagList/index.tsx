import { useRef } from 'react';

import { COPY } from '@/shared/copy';
import { useVisibleItemCount } from '@/shared/hooks/useVisibleItemCount';

import { HiddenTagsChip } from './HiddenTagsChip';
import { TagChip } from './TagChip';

// What the "+N" chip takes at the end of the line: its padding and text, and the gap before it.
// The row publishes it as `--chip-width`, which `TagChip` leaves free in the first tag. Inline
// `style` is banned and a class cannot read this constant, so the class below spells it too:
// the two stay equal.
const CHIP_WIDTH_PX = 52;

/** A tag with a React key that stays unique when the API repeats it. */
interface KeyedTag {
  /** The tag with its occurrence number, so a tag the API repeats still has its own key. */
  key: string;
  tag: string;
}

/** Props of the tag row. */
interface TagListProps {
  tags: string[];
}

function keyTags(tags: string[]): KeyedTag[] {
  const seen = new Map<string, number>();

  return tags.map((tag) => {
    const occurrence = seen.get(tag) ?? 0;

    seen.set(tag, occurrence + 1);

    return { key: `${tag}#${occurrence}`, tag };
  });
}

/**
 * A vacancy's tags on one line. Every tag renders first, `useVisibleItemCount` measures the row,
 * and the tags that do not fit give way to a "+N" chip.
 */
function TagList({ tags }: TagListProps) {
  const listRef = useRef<HTMLUListElement>(null);
  const visibleCount = useVisibleItemCount(listRef, tags, CHIP_WIDTH_PX);
  const visibleTags = keyTags(tags.slice(0, visibleCount));
  const hiddenTags = tags.slice(visibleCount);

  return (
    <ul
      ref={listRef}
      aria-label={COPY.card.tags}
      data-overflow={hiddenTags.length ? '' : undefined}
      className="group flex min-w-0 gap-2 overflow-hidden [--chip-width:52px]"
    >
      {visibleTags.map(({ key, tag }) => (
        <TagChip key={key}>{tag}</TagChip>
      ))}
      {hiddenTags.length ? <HiddenTagsChip hiddenTags={hiddenTags} /> : null}
    </ul>
  );
}

export { TagList };
