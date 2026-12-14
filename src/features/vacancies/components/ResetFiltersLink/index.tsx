import { Link } from 'react-router';

import { ROUTES } from '@/shared/constants/routes';
import { COPY } from '@/shared/copy';
import { cn } from '@/shared/lib/cn';
import { isPlainPrimaryClick } from '@/shared/lib/isPlainPrimaryClick';

import { ACTION_CLASSES } from '../../lib/actionClasses';

/** Props of the reset link. */
interface ResetFiltersLinkProps {
  /** Runs on a plain click, before the navigation unmounts what holds the link; a modified click opens a tab and skips it. */
  onPlainClick: () => void;
  className?: string | undefined;
}

/** "Скинути фільтри": a link to the unfiltered list, drawn as a secondary action. */
function ResetFiltersLink({ onPlainClick, className }: ResetFiltersLinkProps) {
  return (
    <Link
      to={ROUTES.LIST}
      onClick={(event) => {
        if (isPlainPrimaryClick(event)) {
          onPlainClick();
        }
      }}
      className={cn(ACTION_CLASSES.BASE, ACTION_CLASSES.SECONDARY, className)}
    >
      {COPY.list.resetFilters}
    </Link>
  );
}

export { ResetFiltersLink };
