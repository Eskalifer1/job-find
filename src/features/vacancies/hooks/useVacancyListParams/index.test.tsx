import { QueryClient } from '@tanstack/react-query';
import { screen, waitFor } from '@testing-library/react';
import { HttpResponse, http } from 'msw/http';
import { describe, expect, it } from 'vitest';

import { cityKeys } from '@/api/cities/cityKeys';
import { buildApiUrl } from '@/api/client/buildApiUrl';
import { HTTP_STATUS } from '@/api/client/httpStatus';
import { server } from '@/mocks/server';
import { renderWithProviders } from '@/test/renderWithProviders';

import { useVacancyListParams } from '.';

function ParamsProbe() {
  return <output>{JSON.stringify(useVacancyListParams().params)}</output>;
}

function VerifyProbe() {
  return <output>{String(useVacancyListParams().isCityUnverified)}</output>;
}

describe('useVacancyListParams', () => {
  it('returns the parsed params of the URL', () => {
    renderWithProviders(<ParamsProbe />, { url: '/?q=react&page=0002&remote=1&utm=x' });

    expect(screen.getByText('{"q":"react","remote":true,"page":2}')).toBeInTheDocument();
  });

  it('ignores invalid values and leaves the URL as it is', async () => {
    const { queryClient } = renderWithProviders(<ParamsProbe />, {
      url: '/?page=abc&salaryFrom=-1&remote=maybe&q=%20',
    });

    await waitFor(() => expect(queryClient.isFetching()).toBe(0));

    expect(screen.getByText('{}')).toBeInTheDocument();
    expect(window.location.search).toBe('?page=abc&salaryFrom=-1&remote=maybe&q=%20');
  });

  describe('the city', () => {
    it('is kept before the cities load', () => {
      server.use(
        http.get(buildApiUrl('/cities').href, async () => {
          await new Promise(() => undefined);
          return HttpResponse.json([]);
        }),
      );
      renderWithProviders(<ParamsProbe />, { url: '/?city=999' });

      expect(screen.getByText('{"city":999}')).toBeInTheDocument();
    });

    it('is ignored once the cities lack it, without touching the URL', async () => {
      renderWithProviders(<ParamsProbe />, { url: '/?city=999&q=react' });

      expect(await screen.findByText('{"q":"react"}')).toBeInTheDocument();
      expect(window.location.search).toBe('?city=999&q=react');
    });

    it('is kept once the cities list it', async () => {
      const { queryClient } = renderWithProviders(<ParamsProbe />, { url: '/?city=1' });

      await waitFor(() => expect(queryClient.isFetching()).toBe(0));

      expect(screen.getByText('{"city":1}')).toBeInTheDocument();
    });

    it('reports the city unverified while the URL has one and the cities are pending', async () => {
      let release: () => void = () => undefined;
      let hasRequestArrived = false;

      server.use(
        http.get(buildApiUrl('/cities').href, async () => {
          await new Promise<void>((resolve) => {
            release = resolve;
            hasRequestArrived = true;
          });
          return HttpResponse.json([{ id: 999, name: 'Тест' }]);
        }),
      );
      renderWithProviders(<VerifyProbe />, { url: '/?city=999' });

      expect(screen.getByText('true')).toBeInTheDocument();
      await waitFor(() => expect(hasRequestArrived).toBe(true));
      release();

      expect(await screen.findByText('false')).toBeInTheDocument();
    });

    it('has nothing to verify when the URL has no city', () => {
      renderWithProviders(<VerifyProbe />, { url: '/?q=a' });

      expect(screen.getByText('false')).toBeInTheDocument();
    });

    it('stops waiting after the first failed attempt, not after every retry', async () => {
      server.use(
        http.get(
          buildApiUrl('/cities').href,
          () => new HttpResponse(null, { status: HTTP_STATUS.SERVER_ERROR }),
        ),
      );
      const queryClient = new QueryClient({
        defaultOptions: { queries: { retry: 3, retryDelay: 60_000 } },
      });

      renderWithProviders(<VerifyProbe />, { url: '/?city=999', queryClient });

      expect(await screen.findByText('false')).toBeInTheDocument();
    });

    it('does not wait again while a retry of the failed cities is on its way', async () => {
      let isFirstAnswer = true;
      let release: () => void = () => undefined;

      server.use(
        http.get(buildApiUrl('/cities').href, async () => {
          if (isFirstAnswer) {
            isFirstAnswer = false;

            return new HttpResponse(null, { status: HTTP_STATUS.SERVER_ERROR });
          }
          await new Promise<void>((resolve) => {
            release = resolve;
          });

          return HttpResponse.json([{ id: 999, name: 'Тест' }]);
        }),
      );
      const { queryClient } = renderWithProviders(<VerifyProbe />, { url: '/?city=999' });
      await waitFor(() => expect(screen.getByText('false')).toBeInTheDocument());
      await waitFor(() => expect(queryClient.isFetching()).toBe(0));

      void queryClient.refetchQueries({ queryKey: cityKeys.all });
      await waitFor(() => expect(queryClient.isFetching()).toBe(1));

      expect(queryClient.getQueryState(cityKeys.all)?.status).toBe('pending');
      expect(screen.getByText('false')).toBeInTheDocument();
      release();
    });

    it('stops waiting when the cities fail to load', async () => {
      server.use(
        http.get(
          buildApiUrl('/cities').href,
          () => new HttpResponse(null, { status: HTTP_STATUS.SERVER_ERROR }),
        ),
      );
      renderWithProviders(<VerifyProbe />, { url: '/?city=999' });

      expect(await screen.findByText('false')).toBeInTheDocument();
    });

    it('is kept when the cities fail to load', async () => {
      server.use(
        http.get(
          buildApiUrl('/cities').href,
          () => new HttpResponse(null, { status: HTTP_STATUS.SERVER_ERROR }),
        ),
      );
      const { queryClient } = renderWithProviders(<ParamsProbe />, { url: '/?city=999' });

      await waitFor(() => expect(queryClient.isFetching()).toBe(0));

      expect(screen.getByText('{"city":999}')).toBeInTheDocument();
    });
  });
});
