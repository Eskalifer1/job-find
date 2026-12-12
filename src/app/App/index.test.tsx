import { render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';

import { COPY } from '@/shared/copy';

import { App } from '.';

describe('App', () => {
  afterEach(() => {
    vi.unstubAllEnvs();
    vi.resetModules();
  });

  it('renders the page heading', () => {
    render(<App />);

    expect(screen.getByRole('heading', { level: 1, name: 'Вакансії' })).toBeInTheDocument();
  });

  it('shows the demo banner when the API URL is empty', () => {
    render(<App />);

    expect(screen.getByText(COPY.demo.banner)).toBeVisible();
  });

  it('shows no banner when an API URL is set', async () => {
    vi.stubEnv('VITE_API_BASE_URL', 'https://api.example.test');
    vi.resetModules();
    const { App: ConfiguredApp } = await import('.');

    render(<ConfiguredApp />);

    expect(screen.getByRole('heading', { level: 1, name: 'Вакансії' })).toBeInTheDocument();
    expect(screen.queryByText(COPY.demo.banner)).not.toBeInTheDocument();
  });
});
