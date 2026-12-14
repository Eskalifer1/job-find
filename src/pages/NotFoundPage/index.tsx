import { ROUTES } from '@/shared/constants/routes';
import { COPY } from '@/shared/copy';
import { MessagePage } from '@/shared/ui/MessagePage';

/** Any path no route claims: a heading and the way back to the list. */
function NotFoundPage() {
  return (
    <MessagePage
      title={COPY.notFound.title}
      linkLabel={COPY.nav.backToList}
      linkHref={ROUTES.LIST}
    />
  );
}

export { NotFoundPage };
