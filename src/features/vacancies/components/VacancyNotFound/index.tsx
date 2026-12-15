import { ROUTES } from '@/shared/constants/routes';
import { COPY } from '@/shared/copy';
import { MessagePage } from '@/shared/ui/MessagePage';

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
