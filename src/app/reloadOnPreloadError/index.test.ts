import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { reloadOnPreloadError } from '.';

function firePreloadError(): void {
  window.dispatchEvent(new Event('vite:preloadError'));
}

describe('reloadOnPreloadError', () => {
  let stopListening: () => void = () => undefined;

  beforeEach(() => {
    window.sessionStorage.clear();
  });

  afterEach(() => {
    stopListening();
    vi.useRealTimers();
  });

  it('reloads the page when a chunk fails to load', () => {
    const reload = vi.fn();
    stopListening = reloadOnPreloadError({ reload });

    firePreloadError();

    expect(reload).toHaveBeenCalledTimes(1);
  });

  it('reloads only once while the reload keeps failing', () => {
    const reload = vi.fn();
    stopListening = reloadOnPreloadError({ reload });

    firePreloadError();
    firePreloadError();

    expect(reload).toHaveBeenCalledTimes(1);
  });

  it('reloads again for a failure long after the last reload', () => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date('2026-12-15T10:00:00Z'));
    const reload = vi.fn();
    stopListening = reloadOnPreloadError({ reload });

    firePreloadError();
    vi.setSystemTime(new Date('2026-12-15T10:05:00Z'));
    firePreloadError();

    expect(reload).toHaveBeenCalledTimes(2);
  });

  it('does not reload when it cannot remember having done so, to avoid a loop', () => {
    vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw new DOMException('denied', 'SecurityError');
    });
    const reload = vi.fn();
    stopListening = reloadOnPreloadError({ reload });

    firePreloadError();

    expect(reload).not.toHaveBeenCalled();
  });

  it('stops listening once the returned function is called', () => {
    const reload = vi.fn();
    reloadOnPreloadError({ reload })();

    firePreloadError();

    expect(reload).not.toHaveBeenCalled();
  });
});
