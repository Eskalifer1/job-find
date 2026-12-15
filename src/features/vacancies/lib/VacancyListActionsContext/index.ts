import { createContext } from 'react';

interface VacancyListActions {
  beforePageChange: () => void;
  beforeFiltersReset: () => void;
  retryList: () => void;
}

const VacancyListActionsContext = createContext<VacancyListActions | null>(null);

export { type VacancyListActions, VacancyListActionsContext };
