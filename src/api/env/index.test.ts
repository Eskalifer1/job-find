import { describe, expect, it } from 'vitest';

import { ENV, parseEnv } from '.';

describe('parseEnv', () => {
  it.each([
    ['missing', {}],
    ['empty', { VITE_API_BASE_URL: '' }],
    ['whitespace only', { VITE_API_BASE_URL: '  \n ' }],
  ])('is demo mode when the API URL is %s', (_label, raw) => {
    expect(parseEnv(raw)).toEqual({ isDemoMode: true, apiBaseUrl: null });
  });

  it('reads a valid URL as the API base and leaves demo mode off', () => {
    expect(parseEnv({ VITE_API_BASE_URL: 'https://api.example.test/v1' })).toEqual({
      isDemoMode: false,
      apiBaseUrl: 'https://api.example.test/v1',
    });
  });

  it('trims the value around a URL', () => {
    expect(parseEnv({ VITE_API_BASE_URL: ' https://api.example.test/v1 ' })).toEqual({
      isDemoMode: false,
      apiBaseUrl: 'https://api.example.test/v1',
    });
  });

  it.each(['not a url', 'ftp://example.test', '/relative/path'])(
    'throws for the invalid value %j without printing it',
    (value) => {
      const failure = () => parseEnv({ VITE_API_BASE_URL: value });

      expect(failure).toThrow(/VITE_API_BASE_URL/);
      expect(failure).toThrow(
        expect.objectContaining({ message: expect.not.stringContaining(value) }),
      );
    },
  );
});

describe('ENV', () => {
  it('is demo mode under Vitest, which forces the API URL empty', () => {
    expect(ENV.isDemoMode).toBe(true);
  });
});
