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

import { FavoritePlaceholderContext } from '../../lib/FavoritePlaceholderContext';
import { FavoriteToggle } from '.';

const FAVORITE_URL = buildApiUrl('/favorites/:id').href;
const NOT_SAVED = vacancyFixture(1);

interface CachedToggleProps {
  id: number;
  isPlaceholderData?: boolean;
}

/** The toggle fed from the detail cache, as the details page feeds it. */
function CachedToggle({ id, isPlaceholderData = false }: CachedToggleProps) {
  const { data } = useQuery(vacancyQueries.detail(id));

  return data ? (
    <FavoritePlaceholderContext value={isPlaceholderData}>
      <FavoriteToggle id={id} isFavorite={data.isFavorite} />
    </FavoritePlaceholderContext>
  ) : null;
}

function renderToggle(vacancy: Vacancy, isPlaceholderData = false) {
  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false, staleTime: Infinity } },
  });

  queryClient.setQueryData(vacancyKeys.detail(vacancy.id), vacancy);

  return renderWithProviders(
    <CachedToggle id={vacancy.id} isPlaceholderData={isPlaceholderData} />,
    {
      queryClient,
    },
  );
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

  it('saves on click: busy and unchanged until the 204, then "Збережено"', async () => {
    let release: () => void = () => undefined;
    const gate = new Promise<void>((resolve) => {
      release = resolve;
    });

    server.use(
      http.post(FAVORITE_URL, async () => {
        await gate;
        mockFavorites.add(NOT_SAVED.id);

        return new HttpResponse(null, { status: HTTP_STATUS.NO_CONTENT });
      }),
    );
    renderToggle(NOT_SAVED);

    await userEvent.setup().click(await screen.findByRole('button', { name: COPY.favorites.save }));

    const pending = screen.getByRole('button', { name: COPY.favorites.save });

    await waitFor(() => expect(pending).toHaveAttribute('aria-disabled', 'true'));
    expect(pending).toHaveFocus();
    expect(pending).toHaveAttribute('aria-busy', 'true');

    release();

    const saved = await screen.findByRole('button', { name: COPY.favorites.saved });

    await waitFor(() => expect(saved).not.toHaveAttribute('aria-disabled'));
    expect(saved).toHaveFocus();
  });

  it('removes a saved vacancy on click', async () => {
    renderToggle({ ...NOT_SAVED, isFavorite: true });

    await userEvent
      .setup()
      .click(await screen.findByRole('button', { name: COPY.favorites.saved }));

    expect(await screen.findByRole('button', { name: COPY.favorites.save })).toBeInTheDocument();
  });

  it('keeps its text and enables again after a failure, with a toast', async () => {
    server.use(
      http.post(FAVORITE_URL, () => new HttpResponse(null, { status: HTTP_STATUS.SERVER_ERROR })),
    );
    renderToggle(NOT_SAVED);

    const toggle = await screen.findByRole('button', { name: COPY.favorites.save });

    await userEvent.setup().click(toggle);

    expect(await screen.findByText(COPY.favorites.saveFailed)).toBeInTheDocument();
    expect(toggle).toHaveTextContent(COPY.favorites.save);
    expect(toggle).not.toHaveAttribute('aria-disabled');
  });

  it('is disabled while the page shows the list copy', async () => {
    renderToggle(NOT_SAVED, true);

    const toggle = await screen.findByRole('button', { name: COPY.favorites.save });
    expect(toggle).toHaveAttribute('aria-disabled', 'true');
    expect(toggle).toHaveAttribute('tabindex', '-1');
  });
});
