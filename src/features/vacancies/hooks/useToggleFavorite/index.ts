import type { MutationFilters } from '@tanstack/react-query';
import { useMutation, useMutationState, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';

import { ApiError } from '@/api/client/ApiError';
import { addFavorite } from '@/api/favorites/addFavorite';
import { favoriteKeys } from '@/api/favorites/favoriteKeys';
import { removeFavorite } from '@/api/favorites/removeFavorite';
import { vacancyKeys } from '@/api/vacancies/vacancyKeys';
import { vacancyQueries } from '@/api/vacancies/vacancyQueries';
import type { VacancyPage } from '@/api/vacancies/vacancySchema';
import { COPY } from '@/shared/copy';

import { setPageFavorite } from '../../lib/setPageFavorite';

interface UseToggleFavoriteResult {
  /** The write in flight, else the cache, which holds only confirmed values: a failure reverts. */
  isFavorite: boolean;
  /** Flips the latest pending write, else this render's value, so two quick calls flip twice. */
  toggle: () => void;
}

function toPendingValue(variables: unknown): boolean | undefined {
  return typeof variables === 'boolean' ? variables : undefined;
}

/**
 * Optimistic through the UI, not the cache: nothing is written before the `204`, so nothing needs
 * a rollback. Callbacks sit on the hook, not on `mutate`, so they run after the button unmounts.
 */
function useToggleFavorite(id: number, isFavorite: boolean): UseToggleFavoriteResult {
  const queryClient = useQueryClient();
  const mutationKey = favoriteKeys.toggle(id);
  const pending: MutationFilters = { mutationKey, exact: true, status: 'pending' };
  const pendingValue = toPendingValue(
    useMutationState({ filters: pending, select: (mutation) => mutation.state.variables }).at(-1),
  );
  const shown = pendingValue ?? isFavorite;
  const lists = { queryKey: vacancyKeys.lists() };
  const detail = { queryKey: vacancyQueries.detail(id).queryKey, exact: true };
  const { mutate } = useMutation({
    mutationKey,
    // One write at a time per vacancy, so the last click is the last request.
    scope: { id: `favorite-${id}` },
    // Offline, the request fails at once instead of waiting for the connection.
    networkMode: 'always',
    mutationFn: (value: boolean) => (value ? addFavorite(id) : removeFavorite(id)),
    onSuccess: async (_data, value) => {
      // Invalidation alone can leave initial fetches and inactive prefetches running.
      await Promise.all([queryClient.cancelQueries(lists), queryClient.cancelQueries(detail)]);

      for (const [key, page] of queryClient.getQueriesData<VacancyPage>(lists)) {
        if (!page) {
          continue;
        }
        const updatedPage = setPageFavorite(page, id, value);
        const updatedAt = queryClient.getQueryState(key)?.dataUpdatedAt;
        if (updatedPage !== page && updatedAt !== undefined) {
          // The details page seeds its copy from the freshest list page by this timestamp.
          queryClient.setQueryData(key, updatedPage, { updatedAt });
        }
      }

      const detailState = queryClient.getQueryState(detail.queryKey);
      if (detailState?.data && detailState.data.isFavorite !== value) {
        queryClient.setQueryData(
          detail.queryKey,
          { ...detailState.data, isFavorite: value },
          { updatedAt: detailState.dataUpdatedAt },
        );
      }

      void queryClient.invalidateQueries(lists);
      void queryClient.invalidateQueries(detail);
    },
    onError: (error) => {
      // This write is still pending here, so a second one means a later write is waiting.
      if (queryClient.getMutationCache().findAll(pending).length === 1) {
        toast.error(COPY.favorites.saveFailed);
      }

      // No answer (a timeout, a dropped connection): the server may have applied the write.
      if (!(error instanceof ApiError)) {
        void queryClient.invalidateQueries(lists);
        void queryClient.invalidateQueries(detail);
      }
    },
  });

  return {
    isFavorite: shown,
    toggle: () => {
      const latest = toPendingValue(
        queryClient.getMutationCache().findAll(pending).at(-1)?.state.variables,
      );

      mutate(!(latest ?? shown));
    },
  };
}

export { useToggleFavorite };
