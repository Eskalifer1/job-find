import type { FunctionComponent, SVGProps } from 'react';

import { cn } from '@/shared/lib/cn';

import { PageLink } from '../../PageLink';

const ARROW_CLASSES = 'inline-flex size-11 items-center justify-center rounded-control';

interface PageArrowProps {
  icon: FunctionComponent<SVGProps<SVGSVGElement>>;
  label: string;
  page: number;
  isDisabled: boolean;
}

function PageArrow({ icon: Icon, label, page, isDisabled }: PageArrowProps) {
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
      className={cn(ARROW_CLASSES, 'text-ink hover:bg-surface motion-safe:transition-colors')}
    >
      <Icon className="size-6" />
    </PageLink>
  );
}

export { PageArrow };
