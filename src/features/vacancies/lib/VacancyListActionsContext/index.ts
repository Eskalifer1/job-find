import { createContext } from 'react';

/** Actions coordinated by the list route so focus stays on its heading. */
interface VacancyListActions {
  beforePageChange: () => void;
  beforeFiltersReset: () => void;
  retryList: () => void;
}

const VacancyListActionsContext = createContext<VacancyListActions | null>(null);

export { type VacancyListActions, VacancyListActionsContext };
