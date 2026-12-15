import { cityHandlers } from './cityHandlers';
import { favoriteHandlers } from './favoriteHandlers';
import { vacancyHandlers } from './vacancyHandlers';

const handlers = [...vacancyHandlers, ...cityHandlers, ...favoriteHandlers];

export { handlers };
