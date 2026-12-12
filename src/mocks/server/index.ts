import { setupServer } from 'msw/node';

import { handlers } from '@/mocks/handlers';

/** The MSW server for Vitest; overrides go through `server.use(...)` and reset after each test. */
const server = setupServer(...handlers);

export { server };
