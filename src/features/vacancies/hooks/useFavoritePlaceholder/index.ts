import { useContext } from 'react';

import { FavoritePlaceholderContext } from '../../lib/FavoritePlaceholderContext';

/** Whether this control is rendered with placeholder vacancy data. */
function useFavoritePlaceholder(): boolean {
  return useContext(FavoritePlaceholderContext);
}

export { useFavoritePlaceholder };
