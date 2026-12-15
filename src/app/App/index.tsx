import { useEffect } from 'react';

import { QueryClientProvider } from '@tanstack/react-query';
import { RouterProvider } from 'react-router';
import { Toaster } from 'sonner';

import { loadVacancyDetailsPage } from '@/app/loadVacancyDetailsPage';
import { preloadWhenIdle } from '@/app/preloadWhenIdle';
import { queryClient } from '@/app/queryClient';
import { appRouter } from '@/app/router';
import { COPY } from '@/shared/copy';

function App() {
  useEffect(() => preloadWhenIdle(loadVacancyDetailsPage), []);

  return (
    <QueryClientProvider client={queryClient}>
      <RouterProvider router={appRouter} />
      <Toaster containerAriaLabel={COPY.notifications} className="motion-reduce:transition-none!" />
    </QueryClientProvider>
  );
}

export { App };
