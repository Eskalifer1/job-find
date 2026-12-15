import type { ReactNode } from 'react';

import { cn } from '@/shared/lib/cn';

const PAGE_CONTAINER_VARIANTS = {
  content: 'py-6 md:py-10',
  strip: 'py-2',
} as const satisfies Record<string, string>;

interface PageContainerProps {
  children: ReactNode;
  as?: 'div' | 'main';
  variant?: keyof typeof PAGE_CONTAINER_VARIANTS;
}

function PageContainer({ children, as: Element = 'div', variant = 'content' }: PageContainerProps) {
  return (
    <Element className={cn('mx-auto max-w-page px-4 md:px-10', PAGE_CONTAINER_VARIANTS[variant])}>
      {children}
    </Element>
  );
}

export { PageContainer };
