import { NuqsAdapter } from 'nuqs/adapters/react-router/v8';
import { Outlet, ScrollRestoration } from 'react-router';

import { ENV } from '@/api/env';
import { DemoBanner } from '@/app/DemoBanner';
import { PageContainer } from '@/shared/ui/PageContainer';

import { useRouteFocus } from './hooks/useRouteFocus';

/**
 * `ScrollRestoration` restores the position on Back and Forward; nuqs writes pass
 * `preventScrollReset`, so a filter change keeps the scroll.
 */
function AppShell() {
  const routeRef = useRouteFocus();

  return (
    <>
      {ENV.isDemoMode ? <DemoBanner /> : null}
      <ScrollRestoration />
      <PageContainer as="main">
        <NuqsAdapter>
          <div ref={routeRef} tabIndex={-1} className="rounded-control">
            <Outlet context={routeRef} />
          </div>
        </NuqsAdapter>
      </PageContainer>
    </>
  );
}

export { AppShell };
