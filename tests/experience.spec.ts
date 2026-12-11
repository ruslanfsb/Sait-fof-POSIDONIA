import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';
import { centerOn, openWithConfig, TEST_SUPABASE } from './helpers.ts';

test.describe('story: from sea to material', () => {
  test('the pinned stage starts and follows the chapters', async ({ page }) => {
    await page.goto('/');
    const stage = page.locator('[data-voyage-stage]');
    await expect(stage).toHaveClass(/is-ready/, { timeout: 8000 });
    await expect(stage).toHaveAttribute('data-chapter', '0');
    await expect(stage).toHaveAttribute('data-tone', 'dark');

    await centerOn(page, '#chapter-shore');
    await expect(stage).toHaveAttribute('data-chapter', '3');

    await centerOn(page, '#chapter-material');
    await expect(stage).toHaveAttribute('data-chapter', '6');
    await expect(stage).toHaveAttribute('data-tone', 'light');
    await expect(page.locator('.process-strip li')).toHaveCount(6);
    await expect(page.locator('.process-strip li.is-next')).toHaveCount(2);
  });

  test('chapter navigation marks the current chapter (desktop)', async ({ page, isMobile }) => {
    test.skip(isMobile, 'The chapter navigation is shown on wide screens only');
    await page.goto('/');
    await centerOn(page, '#chapter-fiber');
    await expect(page.locator('[data-chapter-link="5"]')).toHaveAttribute('aria-current', 'step');
  });

  test('with reduced motion the story still switches scenes', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto('/');
    const stage = page.locator('[data-voyage-stage]');
    await centerOn(page, '#chapter-renewal');
    await expect(stage).toHaveAttribute('data-chapter', '2');
  });
});

test.describe('materials', () => {
  test('the lens follows the mouse over an illustration', async ({ page, isMobile }) => {
    test.skip(isMobile, 'The interactive lens is for mouse pointers; touch shows a static inset');
    await page.goto('/');
    const visual = page.locator('.specimen-visual').first();
    await visual.scrollIntoViewIfNeeded();
    const box = await visual.boundingBox();
    if (!box) throw new Error('no visual');
    await page.mouse.move(box.x + box.width * 0.5, box.y + box.height * 0.5);
    await page.mouse.move(box.x + box.width * 0.55, box.y + box.height * 0.52);
    await expect(visual).toHaveClass(/is-inspecting/);
    await expect(visual.locator('.lens')).toHaveCSS('opacity', '1');
  });
});

test('FAQ answers open and close', async ({ page }) => {
  await page.goto('/#faq');
  const first = page.locator('.faq-item').first();
  await first.locator('summary').click();
  await expect(first).toHaveAttribute('open', '');
  await expect(first.locator('.faq-answer')).toContainText('flowering marine plant');
  await first.locator('summary').click();
  await expect(first).not.toHaveAttribute('open', '');
});

test('local time in Cyprus is shown', async ({ page }) => {
  await page.goto('/#contact');
  await expect(page.locator('.contact-details [data-cyprus-time]')).toHaveText(/\d{2}:\d{2}.*Cyprus/);
});

test.describe('anonymous statistics', () => {
  test('records one anonymous page view without cookies', async ({ page }) => {
    let payload: Record<string, unknown> | null = null;
    let calls = 0;
    await page.route(`${TEST_SUPABASE.supabaseUrl}/rest/v1/page_views`, async (route) => {
      calls++;
      payload = route.request().postDataJSON();
      await route.fulfill({ status: 201, body: '' });
    });
    await page.addInitScript(() => {
      window.__POSIDONIA_ANALYTICS_TEST__ = true;
    });
    await openWithConfig(page, { ...TEST_SUPABASE, analytics: true });
    await expect.poll(() => calls, { timeout: 5000 }).toBe(1);
    expect(payload).toMatchObject({ path: '/', referrer_host: null });
    expect(['mobile', 'tablet', 'desktop']).toContain((payload as unknown as { device: string }).device);
    expect(await page.context().cookies()).toEqual([]);
  });

  test('respects Do Not Track', async ({ page }) => {
    let calls = 0;
    await page.route(`${TEST_SUPABASE.supabaseUrl}/rest/v1/page_views`, async (route) => {
      calls++;
      await route.fulfill({ status: 201, body: '' });
    });
    await page.addInitScript(() => {
      window.__POSIDONIA_ANALYTICS_TEST__ = true;
      Object.defineProperty(Navigator.prototype, 'doNotTrack', { get: () => '1' });
    });
    await openWithConfig(page, { ...TEST_SUPABASE, analytics: true });
    await page.waitForTimeout(2000);
    expect(calls).toBe(0);
  });
});

test.describe('accessibility (axe-core, WCAG 2.1 A/AA)', () => {
  for (const path of ['/', '/privacy.html']) {
    test(`no violations on ${path}`, async ({ page }) => {
      await page.emulateMedia({ reducedMotion: 'reduce' });
      await page.goto(path);
      await page.waitForTimeout(500);
      const results = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa']).analyze();
      const summary = results.violations.map((v) => `${v.id}: ${v.nodes.length} × ${v.nodes[0]?.target.join(' ')}`);
      expect(summary).toEqual([]);
    });
  }

  test('no violations once the motion layer has split the headlines', async ({ page }) => {
    await page.goto('/');
    await page.evaluate(() => window.scrollTo({ top: 1, behavior: 'instant' }));
    await expect(page.locator('html')).toHaveClass(/has-cinema/, { timeout: 10000 });
    await expect(page.locator('.split-line').first()).toBeAttached();
    // Let the first-visit curtain finish before checking contrast.
    await expect(page.locator('.intro')).toBeHidden({ timeout: 5000 });
    const results = await new AxeBuilder({ page })
      .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'])
      .disableRules(['color-contrast'])
      .analyze();
    const summary = results.violations.map((v) => `${v.id}: ${v.nodes.length} × ${v.nodes[0]?.target.join(' ')}`);
    expect(summary).toEqual([]);
    // Split headlines keep their full text.
    await expect(page.locator('#faq-title')).toHaveText(/\S/);
  });
});

test.describe('first-visit curtain', () => {
  test('plays once per session, lets the pointer through and then gets out of the way', async ({ page }) => {
    await page.goto('/');
    const curtain = page.locator('.intro');
    await expect(page.locator('html')).toHaveClass(/is-intro/);
    await expect(curtain).toHaveCSS('pointer-events', 'none');
    await expect(curtain).toBeHidden({ timeout: 5000 });

    await page.reload();
    await expect(page.locator('html')).not.toHaveClass(/is-intro/);
    await expect(curtain).toBeHidden();
  });

  test('is skipped with reduced motion', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto('/');
    await expect(page.locator('html')).not.toHaveClass(/is-intro/);
    await expect(page.locator('.intro')).toBeHidden();
  });
});

test.describe('photography', () => {
  test('stage and band photos load as responsive images and are credited', async ({ page }) => {
    await page.goto('/');
    const hero = page.locator('.voyage-photo--sea img');
    await expect(hero).toHaveAttribute('fetchpriority', 'high');
    await expect.poll(() => hero.evaluate((img: HTMLImageElement) => img.complete && img.naturalWidth > 0)).toBe(true);

    const band = page.locator('.band-pic img');
    await expect(band).toHaveAttribute('alt', /Posidonia meadow/);
    await band.scrollIntoViewIfNeeded();
    await expect.poll(() => band.evaluate((img: HTMLImageElement) => img.complete && img.naturalWidth > 0)).toBe(true);

    const credits = page.locator('.footer-credits');
    await expect(credits).toContainText('Karim Saari');
    await expect(credits).toContainText('CC BY 4.0');
    await expect(credits).toContainText('CC BY-SA 2.0');
    await expect(credits.locator('a[href^="https://commons.wikimedia.org/wiki/File:"]')).toHaveCount(3);
  });

  test('the band opens from a framed window as it scrolls', async ({ page }) => {
    await page.goto('/');
    const band = page.locator('[data-band]');
    const progress = () => band.evaluate((el) => parseFloat(getComputedStyle(el).getPropertyValue('--p')));
    // The motion layer loads on the first interaction (here: the scroll).
    await page.evaluate(() => {
      const el = document.querySelector('[data-band]')!;
      window.scrollTo({ top: el.getBoundingClientRect().top + window.scrollY - window.innerHeight, behavior: 'instant' });
    });
    await expect(page.locator('html')).toHaveClass(/has-cinema/, { timeout: 10000 });
    await expect.poll(progress).toBeLessThan(0.05);
    await page.evaluate(() => {
      const el = document.querySelector('[data-band]')!;
      const r = el.getBoundingClientRect();
      window.scrollTo({ top: r.top + window.scrollY + r.height - window.innerHeight, behavior: 'instant' });
    });
    await expect.poll(progress).toBeGreaterThan(0.95);
  });

  test('without the motion layer the band is simply open', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto('/');
    const band = page.locator('[data-band]');
    await expect(band.locator('.band-title')).toBeVisible();
    expect(await band.evaluate((el) => getComputedStyle(el).getPropertyValue('--p').trim())).toBe('1');
    await page.mouse.move(40, 40);
    await page.mouse.wheel(0, 400);
    await page.waitForTimeout(2500);
    await expect(page.locator('html')).not.toHaveClass(/has-cinema/);
  });
});
