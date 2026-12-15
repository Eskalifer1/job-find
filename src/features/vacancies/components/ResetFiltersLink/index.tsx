import { Link } from 'react-router';

import { ROUTES } from '@/shared/constants/routes';
import { COPY } from '@/shared/copy';
import { cn } from '@/shared/lib/cn';
import { isPlainPrimaryClick } from '@/shared/lib/isPlainPrimaryClick';

import { useVacancyListActions } from '../../hooks/useVacancyListActions';
import { ACTION_CLASSES } from '../../lib/actionClasses';

/** Props of the reset link. */
interface ResetFiltersLinkProps {
  className?: string | undefined;
}

/** "Скинути фільтри": a link to the unfiltered list, drawn as a secondary action. */
function ResetFiltersLink({ className }: ResetFiltersLinkProps) {
  const { beforeFiltersReset } = useVacancyListActions();

  return (
    <Link
      to={ROUTES.LIST}
      onClick={(event) => {
        if (isPlainPrimaryClick(event)) {
          beforeFiltersReset();
        }
      }}
      className={cn(ACTION_CLASSES.BASE, ACTION_CLASSES.SECONDARY, className)}
    >
      {COPY.list.resetFilters}
    </Link>
  );
}

export { ResetFiltersLink };
