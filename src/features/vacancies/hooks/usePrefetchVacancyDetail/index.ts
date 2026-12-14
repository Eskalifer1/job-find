import { noop, useQueryClient } from '@tanstack/react-query';

import { vacancyQueries } from '@/api/vacancies/vacancyQueries';

/**
 * Returns a function that warms the cache for a vacancy's details page, called when the User
 * hovers or focuses a link to it. A fresh cache entry is not fetched again (`staleTime`), and a
 * failed prefetch is not retried: the details page fetches on its own if the User opens it.
 */
function usePrefetchVacancyDetail(): (vacancyId: number) => void {
  const queryClient = useQueryClient();

  return (vacancyId) => {
    void queryClient.query({ ...vacancyQueries.detail(vacancyId), retry: false }).catch(noop);
  };
}

export { usePrefetchVacancyDetail };
