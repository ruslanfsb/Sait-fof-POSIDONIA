/**
 * Anonymous page-view counter (Supabase). No cookies, no identifiers, no IP
 * storage. Skipped for local previews and when the browser sends Do Not Track
 * or Global Privacy Control.
 */
import { readSiteConfig } from '../shared/contact-mode.ts';

declare global {
  interface Window {
    /** Set by automated tests to allow sending from localhost. */
    __POSIDONIA_ANALYTICS_TEST__?: boolean;
  }
}

export function initAnalytics(): void {
  const cfg = readSiteConfig();
  if (!cfg.analytics || !cfg.supabaseUrl || !cfg.supabaseKey) return;
  const nav = navigator as Navigator & { globalPrivacyControl?: boolean };
  if (nav.doNotTrack === '1' || nav.globalPrivacyControl === true) return;
  const local = /^(localhost|127\.|0\.0\.0\.0|\[::1\])/.test(location.hostname);
  if (local && window.__POSIDONIA_ANALYTICS_TEST__ !== true) return;

  const width = window.innerWidth;
  const device = width < 760 ? 'mobile' : width < 1100 ? 'tablet' : 'desktop';
  let referrer: string | null = null;
  try {
    if (document.referrer) {
      const host = new URL(document.referrer).host;
      if (host && host !== location.host) referrer = host.slice(0, 200);
    }
  } catch {
    referrer = null;
  }
  const body = JSON.stringify({
    path: (location.pathname || '/').slice(0, 200),
    referrer_host: referrer,
    device,
    lang: (navigator.language || '').slice(0, 20) || null,
  });

  const send = (): void => {
    fetch(`${cfg.supabaseUrl}/rest/v1/page_views`, {
      method: 'POST',
      keepalive: true,
      headers: {
        apikey: cfg.supabaseKey,
        Authorization: `Bearer ${cfg.supabaseKey}`,
        'Content-Type': 'application/json',
        Prefer: 'return=minimal',
      },
      body,
    }).catch(() => undefined);
  };
  if (document.readyState === 'complete') window.setTimeout(send, 800);
  else window.addEventListener('load', () => window.setTimeout(send, 800), { once: true });
}
