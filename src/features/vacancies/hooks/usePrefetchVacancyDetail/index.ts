import { noop, useQueryClient } from '@tanstack/react-query';

import { vacancyDetailQuery } from '../../lib/vacancyDetailQuery';

/**
 * It retries as any read does: the details page opened meanwhile joins this request, which
 * must not fail on the first transient error.
 */
function usePrefetchVacancyDetail(): (vacancyId: number) => void {
  const queryClient = useQueryClient();

  return (vacancyId) => {
    void queryClient.query(vacancyDetailQuery(queryClient, vacancyId)).catch(noop);
  };
}

export { usePrefetchVacancyDetail };
