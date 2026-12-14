import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';

import { ENV } from '@/api/env';
import { App } from '@/app/App';
import { reloadOnPreloadError } from '@/app/reloadOnPreloadError';

import './styles/index.css';

// A tab on an old build asks for chunks a newer deploy removed; one reload fetches the new build.
reloadOnPreloadError();

const root = document.getElementById('root');

if (!root) {
  throw new Error('#root is missing from index.html');
}

async function startDemoWorker(): Promise<void> {
  // Dynamic, so the worker and fixtures stay out of the bundle path of a real API URL.
  const { worker } = await import('@/mocks/browser');

  await worker.start({ onUnhandledFrame: 'bypass', quiet: true });
}

async function bootstrap(container: HTMLElement): Promise<void> {
  if (ENV.isDemoMode) {
    // No service worker (insecure origin, private window): render anyway, so error states show.
    await startDemoWorker().catch((error: unknown) => {
      console.error('Demo mode: the mock service worker failed to start.', error);
    });
  }

  createRoot(container).render(
    <StrictMode>
      <App />
    </StrictMode>,
  );
}

await bootstrap(root);
