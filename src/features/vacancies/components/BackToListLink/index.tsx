import type { MouseEvent } from 'react';

import { Link, useLocation, useNavigate } from 'react-router';

import { ROUTES } from '@/shared/constants/routes';
import { COPY } from '@/shared/copy';
import ArrowLeftIcon from '@/shared/icons/arrow-left.svg?react';
import { isPlainPrimaryClick } from '@/shared/lib/isPlainPrimaryClick';

import { isFromListState } from '../../lib/fromListState';

/**
 * "До списку вакансій": a link to the list. When the User came from the list, a plain click goes
 * back in history instead, so the filters, the page and the scroll position come back with it;
 * a pasted link, a new tab or a modified click is the ordinary link.
 */
function BackToListLink() {
  const navigate = useNavigate();
  const { state } = useLocation();

  const goBack = (event: MouseEvent<HTMLAnchorElement>): void => {
    if (isFromListState(state) && isPlainPrimaryClick(event)) {
      event.preventDefault();
      navigate(-1);
    }
  };

  return (
    <Link
      to={ROUTES.LIST}
      onClick={goBack}
      className="inline-flex min-h-11 items-center gap-1.5 self-start font-semibold text-details-action text-link hover:underline"
    >
      <ArrowLeftIcon className="size-5 shrink-0" />
      {COPY.nav.backToList}
    </Link>
  );
}

export { BackToListLink };
