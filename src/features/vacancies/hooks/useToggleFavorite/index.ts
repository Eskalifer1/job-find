import { useIsMutating, useMutation, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';

import { addFavorite } from '@/api/favorites/addFavorite';
import { favoriteKeys } from '@/api/favorites/favoriteKeys';
import { removeFavorite } from '@/api/favorites/removeFavorite';
import { vacancyKeys } from '@/api/vacancies/vacancyKeys';
import { vacancyQueries } from '@/api/vacancies/vacancyQueries';
import type { VacancyPage } from '@/api/vacancies/vacancySchema';
import { COPY } from '@/shared/copy';

import { setPageFavorite } from '../../lib/setPageFavorite';

/** What the favorite hook hands a button. */
interface UseToggleFavoriteResult {
  /** `true` while a request for this vacancy is in flight, from any button for it on screen. */
  isPending: boolean;
  /**
   * Sends `POST /favorites/:id` for `true` and `DELETE` for `false`. On success the new value is
   * written into the cache; on failure a toast says so and nothing changes.
   */
  setFavorite: (isFavorite: boolean) => void;
}

/**
 * Saves or removes one vacancy. Not optimistic: the buttons wait, disabled, for the `204`, then
 * the cached list pages and the detail take the new value and the vacancy's queries are
 * refetched so the server's answer wins. The callbacks sit on the hook, not on `mutate`, so
 * they still run when the button unmounted while the request was in flight.
 */
function useToggleFavorite(id: number): UseToggleFavoriteResult {
  const queryClient = useQueryClient();
  const favorite = { mutationKey: favoriteKeys.toggle(id), exact: true };
  const isPending = useIsMutating(favorite) > 0;
  const { mutate } = useMutation({
    mutationKey: favorite.mutationKey,
    mutationFn: (isFavorite: boolean) => (isFavorite ? addFavorite(id) : removeFavorite(id)),
    onSuccess: async (_data, isFavorite) => {
      const lists = { queryKey: vacancyKeys.lists() };
      const detail = { queryKey: vacancyQueries.detail(id).queryKey, exact: true };

      // Invalidation alone can leave initial fetches and inactive prefetches running.
      await Promise.all([queryClient.cancelQueries(lists), queryClient.cancelQueries(detail)]);

      for (const [key, page] of queryClient.getQueriesData<VacancyPage>(lists)) {
        if (!page) {
          continue;
        }
        const updatedPage = setPageFavorite(page, id, isFavorite);
        const updatedAt = queryClient.getQueryState(key)?.dataUpdatedAt;
        if (updatedPage !== page && updatedAt !== undefined) {
          // The details placeholder uses this timestamp to choose the freshest list copy.
          queryClient.setQueryData(key, updatedPage, { updatedAt });
        }
      }

      const detailState = queryClient.getQueryState(detail.queryKey);
      if (detailState?.data && detailState.data.isFavorite !== isFavorite) {
        queryClient.setQueryData(
          detail.queryKey,
          { ...detailState.data, isFavorite },
          { updatedAt: detailState.dataUpdatedAt },
        );
      }

      void queryClient.invalidateQueries(lists);
      void queryClient.invalidateQueries(detail);
    },
    onError: () => {
      toast.error(COPY.favorites.saveFailed);
    },
  });

  return {
    isPending,
    setFavorite: (isFavorite) => {
      // The mutation cache is updated before the button re-renders as disabled.
      if (!queryClient.isMutating(favorite)) {
        mutate(isFavorite);
      }
    },
  };
}

export { useToggleFavorite };
