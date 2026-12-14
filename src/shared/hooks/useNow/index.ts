import { useSyncExternalStore } from 'react';

const ONE_MINUTE_MS = 60_000;

const listeners = new Set<() => void>();
// The one clock reading every subscriber shares; replaced, never mutated, so it is a valid snapshot.
let now = new Date();
let timer: ReturnType<typeof setTimeout> | undefined;

function startOfMinute(time: number): number {
  return time - (time % ONE_MINUTE_MS);
}

function stopTimer(): void {
  clearTimeout(timer);
  timer = undefined;
}

function tick(): void {
  now = new Date();

  for (const listener of listeners) {
    listener();
  }
  scheduleTick();
}

function scheduleTick(): void {
  stopTimer();
  timer = setTimeout(tick, startOfMinute(Date.now()) + ONE_MINUTE_MS - Date.now());
}

function handleVisibilityChange(): void {
  if (document.hidden) {
    stopTimer();
  } else {
    tick();
  }
}

function subscribe(listener: () => void): () => void {
  listeners.add(listener);

  if (listeners.size === 1) {
    document.addEventListener('visibilitychange', handleVisibilityChange);

    if (!document.hidden) {
      scheduleTick();
    }
  }

  return () => {
    listeners.delete(listener);

    if (listeners.size === 0) {
      document.removeEventListener('visibilitychange', handleVisibilityChange);
      stopTimer();
    }
  };
}

function getSnapshot(): Date {
  // With no timer running (nobody subscribed, or the page hidden) nothing keeps `now` current;
  // it is renewed once its minute is over, and stays the same object within a minute.
  if (timer === undefined && startOfMinute(Date.now()) !== startOfMinute(now.getTime())) {
    now = new Date();
  }

  return now;
}

/**
 * The current time as one clock for the whole app, so every relative date ("5 хвилин тому") moves
 * together. It changes at the start of each wall-clock minute, only while something is subscribed
 * and the page is visible, and at once when the page is shown again.
 */
function useNow(): Date {
  return useSyncExternalStore(subscribe, getSnapshot);
}

export { useNow };
