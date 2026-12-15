import { noop, useQueryClient } from '@tanstack/react-query';

import { vacancyDetailQuery } from '../../lib/vacancyDetailQuery';

/**
 * Returns a function that warms the cache for a vacancy's details page, called when the User
 * hovers or focuses a link to it. A fresh cache entry is not fetched again (`staleTime`). It retries
 * as any read does: the details page opened meanwhile joins this request, which must not fail on
 * the first transient error.
 */
function usePrefetchVacancyDetail(): (vacancyId: number) => void {
  const queryClient = useQueryClient();

  return (vacancyId) => {
    void queryClient.query(vacancyDetailQuery(queryClient, vacancyId)).catch(noop);
  };
}

export { usePrefetchVacancyDetail };
