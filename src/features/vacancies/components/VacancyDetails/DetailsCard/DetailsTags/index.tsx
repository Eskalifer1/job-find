import { COPY } from '@/shared/copy';

import { keyByOccurrence } from '../../../../lib/keyByOccurrence';
import { TagChip } from '../../../TagChip';

interface DetailsTagsProps {
  tags: string[];
}

function DetailsTags({ tags }: DetailsTagsProps) {
  return (
    <ul aria-label={COPY.card.tags} className="flex flex-wrap gap-2">
      {keyByOccurrence(tags).map(({ key, text }) => (
        <TagChip key={key} className="min-w-0 wrap-break-word">
          {text}
        </TagChip>
      ))}
    </ul>
  );
}

export { DetailsTags };
