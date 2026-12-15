import { QueryClient, QueryObserver } from '@tanstack/react-query';
import { describe, expect, it } from 'vitest';

import { vacancyKeys } from '@/api/vacancies/vacancyKeys';
import { vacancyQueries } from '@/api/vacancies/vacancyQueries';
import { vacancyFixture } from '@/test/vacancyFixture';

import { vacancyDetailQuery } from '.';

const LISTED = vacancyFixture(1);

describe('vacancyDetailQuery', () => {
  it('reads the API’s detail key', () => {
    const options = vacancyDetailQuery(new QueryClient(), LISTED.id);

    expect(options.queryKey).toEqual(vacancyKeys.detail(LISTED.id));
  });

  it('seeds the copy from the cached list page that holds the vacancy', () => {
    const queryClient = new QueryClient();
    queryClient.setQueryData(vacancyQueries.list({ page: 2 }).queryKey, {
      items: [LISTED],
      total: 11,
      page: 2,
      pages: 2,
    });

    expect(vacancyDetailQuery(queryClient, LISTED.id).initialData()).toEqual(LISTED);
  });

  it('seeds nothing when no cached list page holds it', () => {
    expect(vacancyDetailQuery(new QueryClient(), LISTED.id).initialData()).toBeUndefined();
  });

  it('dates the copy at the epoch, so it is always stale and always refetched', () => {
    expect(vacancyDetailQuery(new QueryClient(), LISTED.id).initialDataUpdatedAt).toBe(0);
  });

  it('reads as stale data under the app’s 30 s stale time', () => {
    const queryClient = new QueryClient({ defaultOptions: { queries: { retry: false } } });
    queryClient.setQueryData(vacancyQueries.list({}).queryKey, {
      items: [LISTED],
      total: 1,
      page: 1,
      pages: 1,
    });

    const observer = new QueryObserver(queryClient, {
      ...vacancyDetailQuery(queryClient, LISTED.id),
      staleTime: 30_000,
    });

    expect(observer.getCurrentResult()).toMatchObject({
      data: LISTED,
      dataUpdatedAt: 0,
      isStale: true,
    });
  });
});
