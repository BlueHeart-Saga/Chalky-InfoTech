/**
 * Shared recovery logic for the app's error boundaries (app/error.tsx and app/global-error.tsx).
 *
 * Most errors visitors hit on first load are transient: a JS chunk from a previous deployment,
 * a streamed page response that was cut short ("Connection closed"), or a browser extension
 * changing the DOM before React hydrates. A full page reload fixes all of these, so the
 * boundaries reload once automatically. If the error comes back straight away, we stop and
 * show the fallback UI instead, so a real bug can never cause a reload loop.
 */

const RELOAD_KEY = 'chalky:error-reload-at';
const RELOAD_WINDOW_MS = 30_000;

type Gtag = (command: 'event', action: string, params: Record<string, unknown>) => void;

/** Logs the error to the console and, when Google Analytics is loaded, as an exception event. */
export function reportClientError(error: Error & { digest?: string }, boundary: 'page' | 'global') {
  console.error(`[${boundary} error boundary]`, error);
  try {
    const gtag = (window as unknown as { gtag?: Gtag }).gtag;
    gtag?.('event', 'exception', {
      description: `${boundary}: ${error.name}: ${error.message}${error.digest ? ` (digest ${error.digest})` : ''}`.slice(0, 150),
      fatal: boundary === 'global',
    });
  } catch {
    // Reporting must never throw from inside an error boundary
  }
}

/**
 * Reloads the page once if it has not already been reloaded for an error in the last 30 seconds.
 * Returns true when a reload was started, so the caller can render nothing meanwhile.
 */
export function reloadOnceForError(): boolean {
  try {
    const last = Number(window.sessionStorage.getItem(RELOAD_KEY) || 0);
    if (Date.now() - last < RELOAD_WINDOW_MS) return false;
    window.sessionStorage.setItem(RELOAD_KEY, String(Date.now()));
  } catch {
    // sessionStorage can be unavailable (private mode, blocked storage): don't risk a loop
    return false;
  }
  window.location.reload();
  return true;
}
