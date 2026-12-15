import { ROUTES } from '@/shared/constants/routes';
import { COPY } from '@/shared/copy';
import { MessagePage } from '@/shared/ui/MessagePage';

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
