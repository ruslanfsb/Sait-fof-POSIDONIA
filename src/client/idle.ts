/** Runs `fn` once the page has loaded and the main thread is idle. */
export function whenIdle(fn: () => void, timeout = 1500): void {
  const run = (): void => {
    const ric = (window as Window & { requestIdleCallback?: (cb: () => void, o?: { timeout: number }) => number })
      .requestIdleCallback;
    if (ric) ric(fn, { timeout });
    else window.setTimeout(fn, 300);
  };
  if (document.readyState === 'complete') run();
  else window.addEventListener('load', run, { once: true });
}
