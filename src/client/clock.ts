/** Shows the current local time in Cyprus wherever [data-cyprus-time] appears. */
import { readSiteConfig } from '../shared/contact-mode.ts';

export function initClock(): void {
  const els = document.querySelectorAll<HTMLElement>('[data-cyprus-time]');
  if (!els.length) return;
  let format: Intl.DateTimeFormat;
  try {
    format = new Intl.DateTimeFormat('en-GB', {
      timeZone: readSiteConfig().timeZone,
      hour: '2-digit',
      minute: '2-digit',
      timeZoneName: 'short',
    });
  } catch {
    return;
  }
  const tick = (): void => {
    const text = `${format.format(new Date())}, Cyprus`;
    els.forEach((el) => (el.textContent = text));
  };
  tick();
  window.setInterval(tick, 30_000);
}
