import { useEffect, useState } from 'react';

import { QueryClientProvider } from '@tanstack/react-query';
import { RouterProvider } from 'react-router';
import { Toaster } from 'sonner';

import { loadVacancyDetailsPage } from '@/app/loadVacancyDetailsPage';
import { preloadWhenIdle } from '@/app/preloadWhenIdle';
import { createQueryClient } from '@/app/queryClient';
import { appRouter } from '@/app/router';
import { COPY } from '@/shared/copy';

/**
 * Application root: the query cache around the router, and the toaster that failure toasts show
 * in (bottom-right; sonner spans a phone's width at its edge). Once rendered, it warms the
 * details chunk when the browser is idle, so the first click on a vacancy does not wait for it.
 */
function App() {
  const [queryClient] = useState(createQueryClient);

  useEffect(() => preloadWhenIdle(loadVacancyDetailsPage), []);

  return (
    <QueryClientProvider client={queryClient}>
      <RouterProvider router={appRouter} />
      <Toaster containerAriaLabel={COPY.notifications} className="motion-reduce:transition-none!" />
    </QueryClientProvider>
  );
}

export { App };
