import { expect, test } from '@playwright/test';

test.describe('home page', () => {
  test('loads without console errors and exposes core content', async ({ page }) => {
    const errors: string[] = [];
    page.on('console', (msg) => msg.type() === 'error' && errors.push(msg.text()));
    page.on('pageerror', (err) => errors.push(err.message));

    await page.goto('/');
    await expect(page).toHaveTitle(/POSIDONIA/);
    await expect(page.locator('h1')).toHaveCount(1);
    await expect(page.locator('h1')).toHaveText(/From the\s+Mediterranean\.\s*For a Sustainable Future\./);

    // Scroll through the page so every observer, the story and all animations run.
    await page.evaluate(async () => {
      for (let y = 0; y < document.body.scrollHeight; y += 500) {
        window.scrollTo(0, y);
        await new Promise((r) => setTimeout(r, 40));
      }
    });
    await page.waitForTimeout(500);
    expect(errors).toEqual([]);
  });

  test('has SEO and social metadata', async ({ page }) => {
    await page.goto('/');
    await expect(page.locator('meta[name="description"]')).toHaveAttribute('content', /Posidonia oceanica/);
    await expect(page.locator('meta[property="og:title"]')).toHaveAttribute('content', /POSIDONIA/);
    await expect(page.locator('meta[property="og:image"]')).toHaveAttribute('content', /og-image\.png$/);
    const blocks = await page.locator('script[type="application/ld+json"]').allTextContents();
    const types = blocks.map((b) => JSON.parse(b)['@type']);
    expect(types).toEqual(['Organization', 'FAQPage']);
    // FAQ structured data mirrors the visible questions.
    const faq = JSON.parse(blocks[1] ?? '{}');
    await expect(page.locator('.faq-item summary')).toHaveCount(faq.mainEntity.length);

    for (const asset of ['og-image.png', 'favicon.svg', 'apple-touch-icon.png', 'site.webmanifest', 'robots.txt']) {
      const res = await page.request.get(`/${asset}`);
      expect(res.status(), asset).toBe(200);
    }
  });

  test('preloads the first-screen fonts and serves the material illustrations', async ({ page }) => {
    await page.goto('/');
    // Instrument Serif regular and italic (the hero accent) and Manrope.
    await expect(page.locator('link[rel="preload"][as="font"]')).toHaveCount(3);
    for (const src of await page.locator('img.specimen-art, .lens-view img').evaluateAll((imgs) => imgs.map((i) => i.getAttribute('src')))) {
      const res = await page.request.get(`/${src}`);
      expect(res.status(), String(src)).toBe(200);
      expect(res.headers()['content-type']).toContain('image/svg+xml');
    }
  });

  test('every in-page link points to an existing target and other links resolve', async ({ page }) => {
    await page.goto('/');
    const hrefs = await page.locator('a[href]').evaluateAll((links) => links.map((a) => a.getAttribute('href') ?? ''));
    expect(hrefs.length).toBeGreaterThan(30);
    for (const href of new Set(hrefs)) {
      if (href.startsWith('#')) {
        expect(await page.locator(href).count(), `target for ${href}`).toBe(1);
      } else if (!/^(https?:|mailto:)/.test(href)) {
        const res = await page.request.get(new URL(href, page.url()).href);
        expect(res.status(), href).toBe(200);
      }
    }
    for (const rel of await page.locator('a[target="_blank"]').evaluateAll((l) => l.map((a) => a.getAttribute('rel')))) {
      expect(rel).toContain('noopener');
    }
  });

  test('has no horizontal overflow', async ({ page }) => {
    await page.goto('/');
    await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
    expect(overflow).toBeLessThanOrEqual(0);
  });

  test('presents the three materials and future research honestly', async ({ page }) => {
    await page.goto('/');
    const specimens = page.locator('.specimen');
    await expect(specimens).toHaveCount(3);
    await expect(specimens.locator('h3')).toHaveText(['Loose-Fill Insulation', 'Insulation Boards', 'Eco-Plastic']);
    await expect(specimens.locator('.status')).toHaveText([/In development/, /In development/, /In development/]);
    await expect(page.locator('.future .status')).toHaveText('Future research');
    await expect(page.getByText('No POSIDONIA product is commercially available or certified')).toBeAttached();
  });

  test('renders the official logo from the shared sprite', async ({ page }) => {
    await page.goto('/');
    await expect(page.locator('.site-header .brand-mark use')).toHaveAttribute('href', '#pos-mark');
    const display = await page.locator('.svg-sprite').evaluate((el) => getComputedStyle(el).display);
    expect(display).not.toBe('none');
    expect((await page.request.get('/posidonia-logo.svg')).status()).toBe(200);
  });

  test('shows all content with reduced motion', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto('/');
    await page.locator('#team').scrollIntoViewIfNeeded();
    const hidden = await page
      .locator('[data-reveal]')
      .evaluateAll((els) => els.filter((el) => getComputedStyle(el).opacity !== '1').length);
    expect(hidden).toBe(0);
    const dimWords = await page
      .locator('.statement .w')
      .evaluateAll((els) => els.filter((el) => getComputedStyle(el).opacity !== '1').length);
    expect(dimWords).toBe(0);
  });
});

test.describe('mobile menu', () => {
  test.beforeEach(({ isMobile }) => {
    test.skip(!isMobile, 'The menu button is only shown on small screens');
  });

  test('opens, traps focus, closes with Escape and navigates', async ({ page }) => {
    await page.goto('/');
    const toggle = page.locator('[data-menu-toggle]');
    const menu = page.locator('#mobile-menu');

    await toggle.click();
    await expect(toggle).toHaveAttribute('aria-expanded', 'true');
    await expect(menu).toBeVisible();
    await expect(page.locator('main')).toHaveJSProperty('inert', true);

    await page.keyboard.press('Escape');
    await expect(toggle).toHaveAttribute('aria-expanded', 'false');
    await expect(menu).toBeHidden();
    await expect(toggle).toBeFocused();

    await toggle.click();
    await menu.getByRole('link', { name: /Roadmap/ }).click();
    await expect(menu).toBeHidden();
    await expect(page).toHaveURL(/#roadmap$/);
    await expect(page.locator('#roadmap')).toBeInViewport();
  });
});

test('privacy page renders, explains the statistics and links back home', async ({ page }) => {
  await page.goto('/privacy.html');
  await expect(page.locator('h1')).toHaveText('Privacy Policy');
  await expect(page.locator('meta[name="robots"]')).toHaveAttribute('content', /noindex/);
  await expect(page.getByRole('heading', { name: 'Anonymous visit statistics' })).toBeVisible();
  await page.getByRole('link', { name: 'Back to the homepage' }).click();
  await expect(page.locator('h1')).toContainText('Mediterranean.');
});
