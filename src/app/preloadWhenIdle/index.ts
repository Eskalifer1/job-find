// `requestIdleCallback` is missing in Safari; this is the delay that stands in for "later".
const IDLE_FALLBACK_DELAY_MS = 1000;

/**
 * Runs `load` once the browser is idle (`requestIdleCallback`, or a short timer where it is
 * missing) to warm a chunk the User is likely to open. A failure is swallowed: the route's own
 * load handles a chunk that really will not come.
 * @returns a function that cancels the preload if it has not started
 */
function preloadWhenIdle(load: () => Promise<unknown>): () => void {
  const run = (): void => {
    load().catch(() => undefined);
  };

  if (typeof window.requestIdleCallback === 'function') {
    const handle = window.requestIdleCallback(run);

    return () => window.cancelIdleCallback(handle);
  }

  const timer = window.setTimeout(run, IDLE_FALLBACK_DELAY_MS);

  return () => window.clearTimeout(timer);
}

export { preloadWhenIdle };
