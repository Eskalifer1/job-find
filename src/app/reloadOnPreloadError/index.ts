const LAST_RELOAD_KEY = 'preload-error-reloaded-at';
// A reload that fails the same way again within this window is a real outage, not a stale deploy.
const RELOAD_COOLDOWN_MS = 30_000;

/** What the handler may be given besides the browser's own. */
interface ReloadOnPreloadErrorOptions {
  /** Reloads the page; the browser's `location.reload` by default. */
  reload?: () => void;
}

function reloadedRecently(): boolean {
  const reloadedAt = Number(window.sessionStorage.getItem(LAST_RELOAD_KEY));

  return reloadedAt > 0 && Date.now() - reloadedAt < RELOAD_COOLDOWN_MS;
}

/**
 * Reloads the page once when Vite reports a chunk that will not load (`vite:preloadError`): a
 * tab on an old build asking for files a newer deploy removed. The failed import still throws, so
 * the error page may show briefly before the reload lands. A second failure inside the cooldown
 * (the new index.html loads but its chunks do not), or a browser that cannot remember the first
 * (storage denied), does not reload, so a real outage shows the error page instead of looping.
 * @returns a function that removes the listener
 */
function reloadOnPreloadError({
  reload = () => window.location.reload(),
}: ReloadOnPreloadErrorOptions = {}): () => void {
  const onPreloadError = (): void => {
    try {
      if (reloadedRecently()) {
        return;
      }
      window.sessionStorage.setItem(LAST_RELOAD_KEY, String(Date.now()));
    } catch {
      return;
    }
    reload();
  };

  window.addEventListener('vite:preloadError', onPreloadError);

  return () => window.removeEventListener('vite:preloadError', onPreloadError);
}

export { reloadOnPreloadError };
