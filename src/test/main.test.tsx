import { screen } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { COPY } from '@/shared/copy';

// Each test imports the whole app afresh, which passes the default 5 s on a loaded machine.
const APP_IMPORT_TIMEOUT_MS = 20_000;

describe('main', { timeout: APP_IMPORT_TIMEOUT_MS }, () => {
  beforeEach(() => {
    document.body.innerHTML = '<div id="root"></div>';
    vi.resetModules();
  });

  afterEach(() => {
    vi.doUnmock('@/mocks/browser');
    document.body.innerHTML = '';
  });

  it('starts the worker before it renders the app', async () => {
    const start = vi.fn().mockResolvedValue(undefined);
    vi.doMock('@/mocks/browser', () => ({ worker: { start } }));

    await import('@/main');

    expect(start).toHaveBeenCalledOnce();
    expect(await screen.findByRole('heading', { name: COPY.list.title })).toBeInTheDocument();
    expect(screen.getByText(COPY.demo.banner)).toBeVisible();
  });

  it('still renders the app, with the banner, when the worker fails to start', async () => {
    const failure = new Error('no service worker');
    const logged = vi.spyOn(console, 'error').mockImplementation(() => undefined);
    vi.doMock('@/mocks/browser', () => ({
      worker: { start: vi.fn().mockRejectedValue(failure) },
    }));

    await import('@/main');

    expect(await screen.findByRole('heading', { name: COPY.list.title })).toBeInTheDocument();
    expect(screen.getByText(COPY.demo.banner)).toBeVisible();
    expect(logged).toHaveBeenCalledWith(expect.any(String), failure);
  });
});
