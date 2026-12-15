import { useContext } from 'react';

import {
  type VacancyListActions,
  VacancyListActionsContext,
} from '../../lib/VacancyListActionsContext';

function useVacancyListActions(): VacancyListActions {
  const actions = useContext(VacancyListActionsContext);

  if (!actions) {
    throw new Error('List actions require a VacancyListActionsContext provider');
  }

  return actions;
}

export { useVacancyListActions };
