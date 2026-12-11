import type { Page } from '@playwright/test';
import type { SiteConfig } from '../src/shared/contact-mode.ts';

/** Config used when a test needs a "backend": nothing here reaches a real server. */
export const TEST_SUPABASE = {
  supabaseUrl: 'https://test-project.supabase.co',
  supabaseKey: 'sb_publishable_test_key',
};

/**
 * Serves the home page with a modified #site-config, exactly as a build with
 * those settings would contain. Unspecified fields are reset to "not configured",
 * so tests do not depend on the environment the site was built in.
 */
export async function openWithConfig(page: Page, config: Partial<SiteConfig>, path = '/'): Promise<void> {
  const full: SiteConfig = {
    supabaseUrl: '',
    supabaseKey: '',
    analytics: false,
    endpoint: '',
    email: '',
    timeZone: 'Asia/Nicosia',
    ...config,
  };
  await page.route(
    (url) => url.pathname === '/' || url.pathname.endsWith('/index.html'),
    async (route) => {
      const response = await route.fetch();
      const body = (await response.text()).replace(
        /(<script type="application\/json" id="site-config">)[\s\S]*?(<\/script>)/,
        `$1${JSON.stringify(full)}$2`,
      );
      await route.fulfill({ response, body });
    },
  );
  await page.goto(path);
}

/** Scrolls so that the centre of `selector` sits in the centre of the viewport. */
export async function centerOn(page: Page, selector: string): Promise<void> {
  await page.evaluate((sel) => {
    document.documentElement.style.scrollBehavior = 'auto';
    const el = document.querySelector(sel);
    if (!el) throw new Error(`No element ${sel}`);
    const r = el.getBoundingClientRect();
    window.scrollTo(0, r.top + window.scrollY + r.height / 2 - window.innerHeight / 2);
  }, selector);
}
