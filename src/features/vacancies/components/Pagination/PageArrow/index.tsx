import type { FunctionComponent, SVGProps } from 'react';

import { cn } from '@/shared/lib/cn';

import { PageLink } from '../../PageLink';

const ARROW_CLASSES = 'inline-flex size-11 items-center justify-center rounded-control';

/** Props of a previous or next arrow. */
interface PageArrowProps {
  icon: FunctionComponent<SVGProps<SVGSVGElement>>;
  /** The accessible name; the arrow shows only its icon. */
  label: string;
  /** The page it leads to; unused while disabled. */
  page: number;
  /** `true` at the first or last page: the arrow keeps its name and leads nowhere. */
  isDisabled: boolean;
  onPageChange: () => void;
}

/** One arrow of the pagination row. */
function PageArrow({ icon: Icon, label, page, isDisabled, onPageChange }: PageArrowProps) {
  if (isDisabled) {
    return (
      // biome-ignore lint/a11y/useSemanticElements: a disabled link has no href, and an <a> without one breaks useValidAnchor.
      <span
        role="link"
        aria-disabled="true"
        aria-label={label}
        tabIndex={-1}
        className={cn(ARROW_CLASSES, 'text-line')}
      >
        <Icon className="size-6" />
      </span>
    );
  }

  return (
    <PageLink
      page={page}
      label={label}
      onPageChange={onPageChange}
      className={cn(ARROW_CLASSES, 'text-ink hover:bg-surface motion-safe:transition-colors')}
    >
      <Icon className="size-6" />
    </PageLink>
  );
}

export { PageArrow };
