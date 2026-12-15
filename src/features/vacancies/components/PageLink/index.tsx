import type { ReactNode } from 'react';

import { Link } from 'react-router';

import { isPlainPrimaryClick } from '@/shared/lib/isPlainPrimaryClick';

import { usePageTarget } from '../../hooks/usePageTarget';
import { useVacancyListActions } from '../../hooks/useVacancyListActions';

interface PageLinkProps {
  page: number;
  isCurrent?: boolean;
  label?: string;
  className?: string;
  children: ReactNode;
}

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
