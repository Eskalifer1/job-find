import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { preloadWhenIdle } from '.';

describe('preloadWhenIdle', () => {
  afterEach(() => {
    vi.unstubAllGlobals();
    vi.useRealTimers();
  });

  describe('with requestIdleCallback', () => {
    let idleCallbacks: Array<() => void> = [];

    beforeEach(() => {
      idleCallbacks = [];
      vi.stubGlobal('requestIdleCallback', (callback: () => void) => idleCallbacks.push(callback));
      vi.stubGlobal('cancelIdleCallback', (handle: number) => {
        idleCallbacks.splice(handle - 1, 1, () => undefined);
      });
    });

    it('loads only when the browser is idle', () => {
      const load = vi.fn(() => Promise.resolve());

      preloadWhenIdle(load);

      expect(load).not.toHaveBeenCalled();
      idleCallbacks.forEach((callback) => {
        callback();
      });
      expect(load).toHaveBeenCalledTimes(1);
    });

    it('does not load once cancelled', () => {
      const load = vi.fn(() => Promise.resolve());

      preloadWhenIdle(load)();
      idleCallbacks.forEach((callback) => {
        callback();
      });

      expect(load).not.toHaveBeenCalled();
    });
  });

  describe('without requestIdleCallback', () => {
    beforeEach(() => {
      vi.stubGlobal('requestIdleCallback', undefined);
      vi.useFakeTimers();
    });

    it('loads after a short delay', () => {
      const load = vi.fn(() => Promise.resolve());

      preloadWhenIdle(load);

      expect(load).not.toHaveBeenCalled();
      vi.advanceTimersByTime(1000);
      expect(load).toHaveBeenCalledTimes(1);
    });

    it('does not load once cancelled', () => {
      const load = vi.fn(() => Promise.resolve());

      preloadWhenIdle(load)();
      vi.advanceTimersByTime(5000);

      expect(load).not.toHaveBeenCalled();
    });
  });

  it('swallows a failed load: nothing throws, and no rejection is left unhandled', async () => {
    vi.useFakeTimers();
    vi.stubGlobal('requestIdleCallback', undefined);
    const load = vi.fn(() => Promise.reject(new Error('chunk is gone')));

    preloadWhenIdle(load);
    // An unhandled rejection fails the whole Vitest run, so reaching the end is the assertion.
    await vi.advanceTimersByTimeAsync(1000);

    expect(load).toHaveBeenCalledTimes(1);
  });
});
