import { ROUTES } from '@/shared/constants/routes';
import { COPY } from '@/shared/copy';
import { MessagePage } from '@/shared/ui/MessagePage';
import { PageContainer } from '@/shared/ui/PageContainer';

/** What the root route shows when rendering throws: the shell may be what broke, so it has none. */
function RootError() {
  return (
    <PageContainer as="main">
      <MessagePage
        title={COPY.error.title}
        linkLabel={COPY.nav.backToList}
        linkHref={ROUTES.LIST}
      />
    </PageContainer>
  );
}

export { RootError };
