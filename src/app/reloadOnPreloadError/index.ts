const LAST_RELOAD_KEY = 'preload-error-reloaded-at';
// A reload that fails the same way again within this window is a real outage, not a stale deploy.
const RELOAD_COOLDOWN_MS = 30_000;

interface ReloadOnPreloadErrorOptions {
  reload?: () => void;
}

function reloadedRecently(): boolean {
  const reloadedAt = Number(window.sessionStorage.getItem(LAST_RELOAD_KEY));

  return reloadedAt > 0 && Date.now() - reloadedAt < RELOAD_COOLDOWN_MS;
}

/**
 * A failure inside the cooldown, or with storage denied, does not reload: a real outage must show
 * the error page instead of looping. The failed import still throws, so that page may flash first.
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
