import { ROUTES } from '@/shared/constants/routes';
import { COPY } from '@/shared/copy';
import { MessagePage } from '@/shared/ui/MessagePage';

/** The vacancy does not exist: an id the API does not know, or one that is not a vacancy id at all. */
function VacancyNotFound() {
  return (
    <MessagePage
      title={COPY.details.notFoundTitle}
      linkLabel={COPY.nav.backToList}
      linkHref={ROUTES.LIST}
    />
  );
}

export { VacancyNotFound };
