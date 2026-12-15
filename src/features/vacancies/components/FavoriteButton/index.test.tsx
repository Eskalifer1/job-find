import { QueryClient, useQuery } from '@tanstack/react-query';
import { screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { HttpResponse, http } from 'msw/http';
import { describe, expect, it } from 'vitest';

import { buildApiUrl } from '@/api/client/buildApiUrl';
import { HTTP_STATUS } from '@/api/client/httpStatus';
import { vacancyKeys } from '@/api/vacancies/vacancyKeys';
import { vacancyQueries } from '@/api/vacancies/vacancyQueries';
import type { Vacancy, VacancyPage } from '@/api/vacancies/vacancySchema';
import { mockFavorites } from '@/mocks/mockFavorites';
import { server } from '@/mocks/server';
import { COPY } from '@/shared/copy';
import { renderWithProviders } from '@/test/renderWithProviders';
import { vacancyFixture } from '@/test/vacancyFixture';

import { FavoriteButton } from '.';

const FAVORITE_URL = buildApiUrl('/favorites/:id').href;
const NOT_SAVED = vacancyFixture(1);
const SAVED = { ...vacancyFixture(2), isFavorite: true };
const NEIGHBOR = { ...vacancyFixture(3), isFavorite: false };

/** The heart fed from the detail cache, as a card is fed from its list page. */
function CachedHeart({ id }: { id: number }) {
  const { data } = useQuery(vacancyQueries.detail(id));

  return data ? <FavoriteButton id={id} title={data.title} isFavorite={data.isFavorite} /> : null;
}

/** A client that never goes stale on its own, holding `vacancies` as their detail entries. */
function seededClient(...vacancies: Vacancy[]): QueryClient {
  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false, staleTime: Infinity } },
  });

  for (const vacancy of vacancies) {
    queryClient.setQueryData(vacancyKeys.detail(vacancy.id), vacancy);
  }

  return queryClient;
}

/**
 * Holds the answer to a favorite request until `release`, then changes the mock favorites as the
 * real handlers do. `verbs` lists the methods that arrived.
 */
function holdFavoriteAnswer() {
  const verbs: string[] = [];
  let release: () => void = () => undefined;
  const gate = new Promise<void>((resolve) => {
    release = resolve;
  });
  const answer =
    (change: (id: number) => void) =>
    async ({ request, params }: { request: Request; params: Record<string, unknown> }) => {
      verbs.push(request.method);
      await gate;
      change(Number(params.id));

      return new HttpResponse(null, { status: HTTP_STATUS.NO_CONTENT });
    };

  server.use(
    http.post(FAVORITE_URL, answer(mockFavorites.add)),
    http.delete(FAVORITE_URL, answer(mockFavorites.remove)),
  );

  return { verbs, release };
}

describe('FavoriteButton', () => {
  it('is named for its vacancy, so many hearts can be told apart', async () => {
    renderWithProviders(<CachedHeart id={NOT_SAVED.id} />, {
      queryClient: seededClient(NOT_SAVED),
    });

    expect(
      await screen.findByRole('button', { name: COPY.favorites.saveVacancy(NOT_SAVED.title) }),
    ).toBeInTheDocument();
  });

  it.each([false, true])('reports isFavorite=%s as the pressed state', async (isFavorite) => {
    renderWithProviders(<CachedHeart id={NOT_SAVED.id} />, {
      queryClient: seededClient({ ...NOT_SAVED, isFavorite }),
    });

    expect(await screen.findByRole('button', { pressed: isFavorite })).toBeInTheDocument();
    expect(screen.queryByRole('button', { pressed: !isFavorite })).not.toBeInTheDocument();
  });

  it('is a plain button, not a submit', async () => {
    renderWithProviders(<CachedHeart id={NOT_SAVED.id} />, {
      queryClient: seededClient(NOT_SAVED),
    });

    expect(await screen.findByRole('button')).toHaveAttribute('type', 'button');
  });

  it.each([
    ['saves a vacancy that is not saved', NOT_SAVED, 'POST', 'true'],
    ['removes a saved vacancy', SAVED, 'DELETE', 'false'],
  ])(
    '%s: sends %s and flips at once, while the answer is held, with the button enabled and focused',
    async (_label, vacancy, verb, pressedAfter) => {
      const { verbs, release } = holdFavoriteAnswer();

      renderWithProviders(<CachedHeart id={vacancy.id} />, { queryClient: seededClient(vacancy) });
      const heart = await screen.findByRole('button', { pressed: vacancy.isFavorite });

      const user = userEvent.setup();
      await user.tab();
      expect(heart).toHaveFocus();
      await user.keyboard('{Enter}');

      await waitFor(() => expect(heart).toHaveAttribute('aria-pressed', pressedAfter));
      expect(verbs).toEqual([verb]);
      expect(heart).toHaveFocus();
      expect(heart).not.toHaveAttribute('aria-disabled');
      expect(heart).not.toHaveAttribute('aria-busy');
      expect(heart).not.toHaveClass('opacity-70');

      release();

      await waitFor(() => expect(mockFavorites.has(vacancy.id)).toBe(pressedAfter === 'true'));
      expect(heart).toHaveAttribute('aria-pressed', pressedAfter);
      expect(heart).toHaveFocus();
    },
  );

  it('flips every heart for the same vacancy together, and no other', async () => {
    const { release } = holdFavoriteAnswer();

    renderWithProviders(
      <>
        <CachedHeart id={NOT_SAVED.id} />
        <CachedHeart id={NOT_SAVED.id} />
        <CachedHeart id={NEIGHBOR.id} />
      </>,
      { queryClient: seededClient(NOT_SAVED, NEIGHBOR) },
    );
    const [clicked, twin] = await screen.findAllByRole('button', {
      name: COPY.favorites.saveVacancy(NOT_SAVED.title),
    });
    const other = screen.getByRole('button', {
      name: COPY.favorites.saveVacancy(NEIGHBOR.title),
    });

    await userEvent.setup().click(clicked ?? document.body);

    await waitFor(() => expect(twin).toHaveAttribute('aria-pressed', 'true'));
    expect(clicked).toHaveAttribute('aria-pressed', 'true');
    expect(other).toHaveAttribute('aria-pressed', 'false');
    release();
  });

  it('lets the last of fast clicks win: save, remove, save ends saved with three requests in order', async () => {
    const { verbs, release } = holdFavoriteAnswer();

    renderWithProviders(<CachedHeart id={NOT_SAVED.id} />, {
      queryClient: seededClient(NOT_SAVED),
    });
    const heart = await screen.findByRole('button', { pressed: false });
    const user = userEvent.setup();

    await user.click(heart);
    await user.click(heart);
    await user.click(heart);

    expect(heart).toHaveAttribute('aria-pressed', 'true');
    release();

    await waitFor(() => expect(verbs).toEqual(['POST', 'DELETE', 'POST']));
    await waitFor(() => expect(mockFavorites.has(NOT_SAVED.id)).toBe(true));
    expect(heart).toHaveAttribute('aria-pressed', 'true');
  });

  it.each([
    ['a 500', () => new HttpResponse(null, { status: HTTP_STATUS.SERVER_ERROR })],
    ['a network error', () => HttpResponse.error()],
  ])('returns to its state after %s, with one toast', async (_label, respond) => {
    server.use(http.all(FAVORITE_URL, respond));
    renderWithProviders(<CachedHeart id={NOT_SAVED.id} />, {
      queryClient: seededClient(NOT_SAVED),
    });
    const heart = await screen.findByRole('button', { pressed: false });

    await userEvent.setup().click(heart);

    expect(await screen.findByText(COPY.favorites.saveFailed)).toBeInTheDocument();
    await waitFor(() => expect(heart).toHaveAttribute('aria-pressed', 'false'));
    expect(screen.getAllByText(COPY.favorites.saveFailed)).toHaveLength(1);
    expect(heart).not.toHaveAttribute('aria-disabled');
  });

  it('writes the new value into every cached list page that holds the vacancy, and its detail', async () => {
    const queryClient = seededClient(NOT_SAVED);
    const unfiltered: VacancyPage = { items: [NOT_SAVED], total: 1, page: 1, pages: 1 };
    const filtered: VacancyPage = { items: [SAVED, NOT_SAVED], total: 2, page: 1, pages: 1 };
    const elsewhere: VacancyPage = { items: [SAVED], total: 1, page: 2, pages: 2 };

    queryClient.setQueryData(vacancyQueries.list({}).queryKey, unfiltered);
    queryClient.setQueryData(vacancyQueries.list({ q: 'a' }).queryKey, filtered);
    queryClient.setQueryData(vacancyQueries.list({ q: 'a', page: 2 }).queryKey, elsewhere);
    renderWithProviders(<CachedHeart id={NOT_SAVED.id} />, { queryClient });

    await userEvent.setup().click(await screen.findByRole('button', { pressed: false }));

    await waitFor(() =>
      expect(queryClient.getQueryData(vacancyKeys.detail(NOT_SAVED.id))).toMatchObject({
        isFavorite: true,
      }),
    );
    expect(queryClient.getQueryData(vacancyQueries.list({}).queryKey)).toMatchObject({
      items: [{ id: NOT_SAVED.id, isFavorite: true }],
    });
    expect(queryClient.getQueryData(vacancyQueries.list({ q: 'a' }).queryKey)).toMatchObject({
      items: [
        { id: SAVED.id, isFavorite: true },
        { id: NOT_SAVED.id, isFavorite: true },
      ],
    });
    expect(queryClient.getQueryData(vacancyQueries.list({ q: 'a', page: 2 }).queryKey)).toBe(
      elsewhere,
    );
  });
});
