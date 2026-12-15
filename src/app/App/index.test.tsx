import { render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';

import { COPY } from '@/shared/copy';
import { vacancyFixture } from '@/test/vacancyFixture';

import { App } from '.';

describe('App', () => {
  afterEach(() => {
    vi.unstubAllEnvs();
    vi.unstubAllGlobals();
    vi.resetModules();
    window.history.pushState({}, '', '/');
  });

  it('renders the vacancy list at /', async () => {
    render(<App />);

    expect(screen.getByRole('heading', { level: 1, name: COPY.list.title })).toBeInTheDocument();
    expect((await screen.findAllByRole('article')).length).toBeGreaterThan(0);
    expect(screen.getByRole('main')).toBeInTheDocument();
  });

  it('mounts one toaster for the failure toasts', async () => {
    render(<App />);
    await screen.findAllByRole('article');

    expect(screen.getAllByRole('region', { name: /^Сповіщення/ })).toHaveLength(1);
  });

  it('asks the browser to preload the details chunk when it is idle', async () => {
    const requestIdleCallback = vi.fn(() => 1);
    vi.stubGlobal('requestIdleCallback', requestIdleCallback);
    vi.stubGlobal('cancelIdleCallback', vi.fn());

    const { unmount } = render(<App />);
    await screen.findAllByRole('article');

    expect(requestIdleCallback).toHaveBeenCalledTimes(1);
    // Unmounting cancels the callback, which needs the stub still in place.
    unmount();
  });

  it('shows the demo banner above the page when the API URL is empty', async () => {
    render(<App />);

    expect(screen.getByText(COPY.demo.banner)).toBeVisible();
    await screen.findAllByRole('article');
  });

  it('shows no banner when an API URL is set', async () => {
    vi.stubEnv('VITE_API_BASE_URL', 'https://api.example.test');
    vi.resetModules();
    const { App: ConfiguredApp } = await import('.');

    render(<ConfiguredApp />);

    expect(screen.getByRole('heading', { level: 1, name: COPY.list.title })).toBeInTheDocument();
    expect(screen.queryByText(COPY.demo.banner)).not.toBeInTheDocument();
  });

  it.each(['/foo', '/vacancies', '/vacancies/1/extra'])(
    'shows the not-found page in the shell at %s',
    async (path) => {
      window.history.pushState({}, '', path);
      vi.resetModules();
      const { App: RoutedApp } = await import('.');

      render(<RoutedApp />);

      const heading = screen.getByRole('heading', { level: 1, name: COPY.notFound.title });

      expect(screen.getByRole('main')).toContainElement(heading);
      expect(screen.getByRole('link', { name: COPY.nav.backToList })).toHaveAttribute('href', '/');
      expect(screen.getByText(COPY.demo.banner)).toBeVisible();
    },
  );

  describe('the vacancy details route', () => {
    async function openAt(path: string) {
      window.history.pushState({}, '', path);
      vi.resetModules();
      const { App: RoutedApp } = await import('.');

      return render(<RoutedApp />);
    }

    it('loads the details page lazily inside the shell', async () => {
      const { title } = vacancyFixture(1);

      await openAt('/vacancies/1');

      const heading = await screen.findByRole('heading', { level: 1, name: title });

      expect(screen.getByRole('main')).toContainElement(heading);
      expect(screen.getByRole('link', { name: COPY.nav.backToList })).toHaveAttribute('href', '/');
      expect(screen.getByText(COPY.demo.banner)).toBeVisible();
    });

    it('draws the shell, the back link and a skeleton while the chunk loads, then the page', async () => {
      await openAt('/vacancies/1');

      expect(screen.getByText(COPY.demo.banner)).toBeVisible();
      expect(screen.getByRole('main')).toContainElement(
        screen.getByRole('link', { name: COPY.nav.backToList }),
      );
      expect(screen.getByRole('status')).toHaveTextContent(COPY.details.loading);
      expect(document.title).toBe(COPY.details.loading);
      expect(screen.queryByRole('heading', { level: 1 })).not.toBeInTheDocument();
      expect(document.querySelector('[aria-busy="true"]')).toBeInTheDocument();

      await screen.findByRole('heading', { level: 1, name: vacancyFixture(1).title });
    });

    it('shows the not-found message for an id that is not a number', async () => {
      await openAt('/vacancies/abc');

      expect(
        await screen.findByRole('heading', { level: 1, name: COPY.details.notFoundTitle }),
      ).toBeVisible();
    });
  });
});
