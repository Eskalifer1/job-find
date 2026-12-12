import { afterEach, describe, expect, it, vi } from 'vitest';

import { buildApiUrl } from '.';

describe('buildApiUrl', () => {
  afterEach(() => {
    vi.unstubAllEnvs();
    vi.resetModules();
  });

  it('puts the path under /api on the current origin in demo mode', () => {
    expect(buildApiUrl('/vacancies/7').href).toBe(`${window.location.origin}/api/vacancies/7`);
  });

  it('appends search params', () => {
    const url = buildApiUrl('/vacancies', new URLSearchParams({ q: 'react', page: '2' }));

    expect(url.pathname).toBe('/api/vacancies');
    expect(url.search).toBe('?q=react&page=2');
  });

  it('builds against the configured base URL and tolerates a trailing slash', async () => {
    vi.stubEnv('VITE_API_BASE_URL', 'https://api.example.test/v1/');
    vi.resetModules();
    const { buildApiUrl: buildConfigured } = await import('.');

    expect(buildConfigured('/cities').href).toBe('https://api.example.test/v1/cities');
  });

  it('keeps the base URL query, merges the request params into it and drops the hash', async () => {
    vi.stubEnv('VITE_API_BASE_URL', 'https://api.example.test/v1/?token=fake&page=9#section');
    vi.resetModules();
    const { buildApiUrl: buildConfigured } = await import('.');

    const url = buildConfigured('/vacancies', new URLSearchParams({ q: 'react', page: '2' }));

    expect(url.pathname).toBe('/v1/vacancies');
    expect(url.searchParams.get('token')).toBe('fake');
    expect(url.searchParams.get('q')).toBe('react');
    expect(url.searchParams.getAll('page')).toEqual(['2']);
    expect(url.hash).toBe('');
  });

  it('keeps the base URL query when there are no request params', async () => {
    vi.stubEnv('VITE_API_BASE_URL', 'https://api.example.test?token=fake');
    vi.resetModules();
    const { buildApiUrl: buildConfigured } = await import('.');

    expect(buildConfigured('/cities').href).toBe('https://api.example.test/cities?token=fake');
  });
});
