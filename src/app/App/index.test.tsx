import { render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';

import { COPY } from '@/shared/copy';

import { App } from '.';

describe('App', () => {
  afterEach(() => {
    vi.unstubAllEnvs();
    vi.resetModules();
    window.history.pushState({}, '', '/');
  });

  it('renders the vacancy list at /', async () => {
    render(<App />);

    expect(screen.getByRole('heading', { level: 1, name: COPY.list.title })).toBeInTheDocument();
    expect((await screen.findAllByRole('article')).length).toBeGreaterThan(0);
    expect(screen.getByRole('main')).toBeInTheDocument();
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

  it.each(['/vacancies/1', '/foo'])('shows the not-found page in the shell at %s', async (path) => {
    window.history.pushState({}, '', path);
    vi.resetModules();
    const { App: RoutedApp } = await import('.');

    render(<RoutedApp />);

    const heading = screen.getByRole('heading', { level: 1, name: COPY.notFound.title });

    expect(screen.getByRole('main')).toContainElement(heading);
    expect(screen.getByRole('link', { name: COPY.nav.backToList })).toHaveAttribute('href', '/');
    expect(screen.getByText(COPY.demo.banner)).toBeVisible();
  });
});
