import { QueryClient, useQuery } from '@tanstack/react-query';
import { screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { HttpResponse, http } from 'msw/http';
import { describe, expect, it } from 'vitest';

import { buildApiUrl } from '@/api/client/buildApiUrl';
import { HTTP_STATUS } from '@/api/client/httpStatus';
import { vacancyKeys } from '@/api/vacancies/vacancyKeys';
import { vacancyQueries } from '@/api/vacancies/vacancyQueries';
import type { Vacancy } from '@/api/vacancies/vacancySchema';
import { mockFavorites } from '@/mocks/mockFavorites';
import { server } from '@/mocks/server';
import { COPY } from '@/shared/copy';
import { renderWithProviders } from '@/test/renderWithProviders';
import { vacancyFixture } from '@/test/vacancyFixture';

import { FavoriteToggle } from '.';

const FAVORITE_URL = buildApiUrl('/favorites/:id').href;
const NOT_SAVED = vacancyFixture(1);

/** The toggle fed from the detail cache, as the details page feeds it. */
function CachedToggle({ id }: { id: number }) {
  const { data } = useQuery(vacancyQueries.detail(id));

  return data ? <FavoriteToggle id={id} isFavorite={data.isFavorite} /> : null;
}

function renderToggle(vacancy: Vacancy) {
  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false, staleTime: Infinity } },
  });

  queryClient.setQueryData(vacancyKeys.detail(vacancy.id), vacancy);

  return renderWithProviders(<CachedToggle id={vacancy.id} />, { queryClient });
}

describe('FavoriteToggle', () => {
  it.each([
    [false, 'Зберегти'],
    [true, 'Збережено'],
  ])('with isFavorite=%s shows "%s" as its name', async (isFavorite, text) => {
    renderToggle({ ...NOT_SAVED, isFavorite });

    const toggle = await screen.findByRole('button', { name: text });

    expect(toggle).toHaveTextContent(text);
    expect(toggle).toHaveAttribute('type', 'button');
  });

  it.each([false, true])(
    'leaves the state to its visible text, with no aria-pressed (isFavorite=%s)',
    async (isFavorite) => {
      renderToggle({ ...NOT_SAVED, isFavorite });

      expect(await screen.findByRole('button')).not.toHaveAttribute('aria-pressed');
    },
  );

  it.each([
    [false, false],
    [true, true],
  ])('with isFavorite=%s the heart is filled: %s', async (isFavorite, isFilled) => {
    const { container } = renderToggle({ ...NOT_SAVED, isFavorite });

    await screen.findByRole('button');

    expect(container.querySelector('svg')?.classList.contains('fill-current')).toBe(isFilled);
  });

  it('saves on click: reads "Збережено" at once while the answer is held, enabled and focused', async () => {
    let release: () => void = () => undefined;
    const gate = new Promise<void>((resolve) => {
      release = resolve;
    });
    const verbs: string[] = [];

    server.use(
      http.post(FAVORITE_URL, async ({ request }) => {
        verbs.push(request.method);
        await gate;
        mockFavorites.add(NOT_SAVED.id);

        return new HttpResponse(null, { status: HTTP_STATUS.NO_CONTENT });
      }),
    );
    renderToggle(NOT_SAVED);

    await userEvent.setup().click(await screen.findByRole('button', { name: COPY.favorites.save }));

    const saved = await screen.findByRole('button', { name: COPY.favorites.saved });

    expect(verbs).toEqual(['POST']);
    expect(saved).toHaveFocus();
    expect(saved).not.toHaveAttribute('aria-disabled');
    expect(saved).not.toHaveAttribute('aria-busy');
    expect(saved).not.toHaveClass('opacity-70');

    release();

    await waitFor(() => expect(mockFavorites.has(NOT_SAVED.id)).toBe(true));
    expect(saved).toHaveTextContent(COPY.favorites.saved);
    expect(saved).toHaveFocus();
  });

  it('removes a saved vacancy on click', async () => {
    renderToggle({ ...NOT_SAVED, isFavorite: true });

    await userEvent
      .setup()
      .click(await screen.findByRole('button', { name: COPY.favorites.saved }));

    expect(await screen.findByRole('button', { name: COPY.favorites.save })).toBeInTheDocument();
  });

  it.each([
    ['a 500', () => new HttpResponse(null, { status: HTTP_STATUS.SERVER_ERROR })],
    ['a network error', () => HttpResponse.error()],
  ])('returns to "Зберегти" after %s, with a toast', async (_label, respond) => {
    server.use(http.post(FAVORITE_URL, respond));
    renderToggle(NOT_SAVED);

    const toggle = await screen.findByRole('button', { name: COPY.favorites.save });

    await userEvent.setup().click(toggle);

    expect(await screen.findByText(COPY.favorites.saveFailed)).toBeInTheDocument();
    await waitFor(() => expect(toggle).toHaveTextContent(COPY.favorites.save));
    expect(toggle).not.toHaveAttribute('aria-disabled');
  });
});
