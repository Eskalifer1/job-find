import { createContext } from 'react';

/** Whether the vacancy data on this surface is a placeholder from its query observer. */
const FavoritePlaceholderContext = createContext(false);

export { FavoritePlaceholderContext };
