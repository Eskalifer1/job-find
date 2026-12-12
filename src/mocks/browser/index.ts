import { setupWorker } from 'msw/browser';

import { handlers } from '@/mocks/handlers';

/** The MSW service worker for demo mode, loaded by `main.tsx` only when there is no API URL. */
const worker = setupWorker(...handlers);

export { worker };
