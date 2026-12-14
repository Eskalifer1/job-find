import { useState } from 'react';

import { QueryClientProvider } from '@tanstack/react-query';
import { RouterProvider } from 'react-router';

import { createQueryClient } from '@/app/queryClient';
import { appRouter } from '@/app/router';

/** Application root: the query cache around the router. */
function App() {
  const [queryClient] = useState(createQueryClient);

  return (
    <QueryClientProvider client={queryClient}>
      <RouterProvider router={appRouter} />
    </QueryClientProvider>
  );
}

export { App };
