/**
 * Keeps track of whether a page is on its way, so one door animation can cover
 * both waits: before the next page responds, and while its content streams in.
 * A tiny store instead of React context, so any component can report a wait.
 */
const listeners = new Set<() => void>();
let navigating = false;
let streaming = 0;
let giveUp: ReturnType<typeof setTimeout> | undefined;

/** Never leave the door up if a navigation is canceled or fails quietly. */
const GIVE_UP_MS = 20_000;

const notify = () => listeners.forEach((listener) => listener());

export const subscribe = (listener: () => void) => {
  listeners.add(listener);
  return () => void listeners.delete(listener);
};
export const isLoading = () => navigating || streaming > 0;

/** Call just before opening `href`. Does nothing if that is the page already showing. */
export function startNavigation(href: string) {
  if (!opensAnotherPage(href, window.location.href)) return;
  navigating = true;
  clearTimeout(giveUp);
  giveUp = setTimeout(endNavigation, GIVE_UP_MS);
  notify();
}

export function endNavigation() {
  navigating = false;
  clearTimeout(giveUp);
  notify();
}

/** Call when a placeholder appears; call the returned function when it goes away. */
export function startStreaming() {
  streaming++;
  notify();
  return () => {
    streaming--;
    notify();
  };
}

/** True when following `href` from `current` loads another page (not a hash or another site). */
export function opensAnotherPage(href: string, current: string): boolean {
  const to = new URL(href, current);
  const from = new URL(current);
  return to.origin === from.origin && to.pathname + to.search !== from.pathname + from.search;
}
