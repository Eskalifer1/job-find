import type { ReactNode } from 'react';

import { Link } from 'react-router';

import { isPlainPrimaryClick } from '@/shared/lib/isPlainPrimaryClick';

import { usePageTarget } from '../../hooks/usePageTarget';
import { useVacancyListActions } from '../../hooks/useVacancyListActions';

/** Props of a link to one page of the list. */
interface PageLinkProps {
  /** The page it leads to, from 1. */
  page: number;
  /** `true` on the link to the page on screen: it is marked with `aria-current`. */
  isCurrent?: boolean;
  /** The accessible name, where the children are not one. */
  label?: string;
  className?: string;
  children: ReactNode;
}

/** A real link to another page of the same list: the other URL keys stay, page 1 drops `page`. */
function PageLink({ page, isCurrent = false, label, className, children }: PageLinkProps) {
  const toPage = usePageTarget();
  const { beforePageChange } = useVacancyListActions();

  return (
    <Link
      to={toPage(page)}
      aria-current={isCurrent ? 'page' : undefined}
      aria-label={label}
      className={className}
      onClick={(event) => {
        if (isPlainPrimaryClick(event)) {
          beforePageChange();
        }
      }}
    >
      {children}
    </Link>
  );
}

export { PageLink };
