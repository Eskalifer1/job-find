import type { ReactNode } from 'react';

import { cn } from '@/shared/lib/cn';

const PAGE_CONTAINER_VARIANTS = {
  /** The page body: generous space above and below. */
  content: 'py-6 md:py-10',
  /** A thin strip, such as the demo banner. */
  strip: 'py-2',
} as const satisfies Record<string, string>;

/** Props of the page column. */
interface PageContainerProps {
  children: ReactNode;
  /** The element to render; `main` for the page's one main landmark. */
  as?: 'div' | 'main';
  variant?: keyof typeof PAGE_CONTAINER_VARIANTS;
}

/** The centered `max-w-page` column every surface sits in: 16px side padding, 40px from `md:`. */
function PageContainer({ children, as: Element = 'div', variant = 'content' }: PageContainerProps) {
  return (
    <Element className={cn('mx-auto max-w-page px-4 md:px-10', PAGE_CONTAINER_VARIANTS[variant])}>
      {children}
    </Element>
  );
}

export { PageContainer };
