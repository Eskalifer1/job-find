import { VacancyCardSkeleton } from '../../VacancyCardSkeleton';

// Fixed ids: the placeholders are identical and never reorder, so there is no data to key by.
const SKELETON_SLOT_IDS = ['first', 'second', 'third', 'fourth', 'fifth'] as const;

/** Placeholder cards while a list that is not cached loads. Hidden from a screen reader, which hears the status note. */
function SkeletonList() {
  return (
    <ul aria-hidden="true" className="flex flex-col gap-4">
      {SKELETON_SLOT_IDS.map((id) => (
        <li key={id}>
          <VacancyCardSkeleton />
        </li>
      ))}
    </ul>
  );
}

export { SkeletonList };
