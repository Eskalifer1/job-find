import { NuqsAdapter } from 'nuqs/adapters/react-router/v8';
import { Outlet } from 'react-router';

import { ENV } from '@/api/env';
import { DemoBanner } from '@/app/DemoBanner';
import { PageContainer } from '@/shared/ui/PageContainer';

/**
 * The frame every route renders in: the demo banner when it applies, then `<main>` in the
 * container. The nuqs adapter wraps the routes so any of them can keep state in the query string.
 */
function AppShell() {
  return (
    <>
      {ENV.isDemoMode ? <DemoBanner /> : null}
      <PageContainer as="main">
        <NuqsAdapter>
          <Outlet />
        </NuqsAdapter>
      </PageContainer>
    </>
  );
}

export { AppShell };
