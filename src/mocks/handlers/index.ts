import { cityHandlers } from './cityHandlers';
import { favoriteHandlers } from './favoriteHandlers';
import { vacancyHandlers } from './vacancyHandlers';

/** Every request handler of the mock API, shared by demo mode, Vitest and Playwright. */
const handlers = [...vacancyHandlers, ...cityHandlers, ...favoriteHandlers];

export { handlers };
