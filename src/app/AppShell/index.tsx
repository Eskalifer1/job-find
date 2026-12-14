import { Outlet } from 'react-router';

import { ENV } from '@/api/env';
import { DemoBanner } from '@/app/DemoBanner';
import { PageContainer } from '@/shared/ui/PageContainer';

/** The frame every route renders in: the demo banner when it applies, then `<main>` in the container. */
function AppShell() {
  return (
    <>
      {ENV.isDemoMode ? <DemoBanner /> : null}
      <PageContainer as="main">
        <Outlet />
      </PageContainer>
    </>
  );
}

export { AppShell };
