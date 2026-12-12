import { useState } from 'react';

import { QueryClientProvider } from '@tanstack/react-query';

import { ENV } from '@/api/env';
import { DemoBanner } from '@/app/DemoBanner';
import { createQueryClient } from '@/app/queryClient';
import { COPY } from '@/shared/copy';

/** Application root. Stage 4 replaces this placeholder with the router. */
function App() {
  const [queryClient] = useState(createQueryClient);

  return (
    <QueryClientProvider client={queryClient}>
      {ENV.isDemoMode ? <DemoBanner /> : null}
      <main className="mx-auto max-w-page px-4 py-6 md:px-10 md:py-10">
        <h1 className="font-semibold text-page-title">{COPY.app.title}</h1>
      </main>
    </QueryClientProvider>
  );
}

export { App };
