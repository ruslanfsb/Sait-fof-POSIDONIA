import { expect, test, type Page } from '@playwright/test';
import { openWithConfig, TEST_SUPABASE } from './helpers.ts';

async function fillValid(page: Page) {
  await page.locator('#cf-name').fill('Maria Georgiou');
  await page.locator('#cf-email').fill('maria@example.org');
  await page.locator('#cf-org').fill('Coastal Research Lab');
  await page.locator('#cf-topic').selectOption('research');
  await page.locator('#cf-message').fill('We would like to discuss joint testing of fiber samples.');
  await page.locator('#cf-consent').check();
}

const submit = (page: Page) => page.locator('[data-submit]');
const status = (page: Page) => page.locator('[data-form-status]');
const SUPABASE_INSERT = `${TEST_SUPABASE.supabaseUrl}/rest/v1/contact_messages`;

test.describe('contact form — nothing configured', () => {
  test('is visibly inactive and does not pretend to send', async ({ page }) => {
    await openWithConfig(page, {}, '/#contact');
    await expect(submit(page)).toBeDisabled();
    await expect(page.locator('[data-form-note]')).toContainText('being set up');
    await expect(page.locator('.contact-details')).toContainText('To be published');
  });
});

test.describe('contact form — Supabase (default backend)', () => {
  test('validates required fields accessibly before sending anything', async ({ page }) => {
    let requests = 0;
    await page.route(SUPABASE_INSERT, (route) => {
      requests++;
      return route.fulfill({ status: 201, body: '' });
    });
    await openWithConfig(page, TEST_SUPABASE, '/#contact');
    await expect(submit(page)).toBeEnabled();
    await submit(page).click();

    for (const id of ['cf-name', 'cf-email', 'cf-message', 'cf-consent']) {
      await expect(page.locator(`#${id}`)).toHaveAttribute('aria-invalid', 'true');
      await expect(page.locator(`#${id}-error`)).toBeVisible();
    }
    await expect(page.locator('#cf-name')).toBeFocused();
    await page.locator('#cf-email').fill('not-an-email');
    await submit(page).click();
    await expect(page.locator('#cf-email-error')).toContainText('valid email');
    await page.locator('#cf-name').fill('Maria');
    await expect(page.locator('#cf-name')).not.toHaveAttribute('aria-invalid', 'true');
    expect(requests).toBe(0);
  });

  test('inserts the enquiry with the publishable key and confirms only after success', async ({ page }) => {
    let headers: Record<string, string> = {};
    let payload: Record<string, unknown> | null = null;
    await page.route(SUPABASE_INSERT, async (route) => {
      headers = route.request().headers();
      payload = route.request().postDataJSON();
      await route.fulfill({ status: 201, body: '' });
    });
    await openWithConfig(page, TEST_SUPABASE, '/#contact');
    await expect(page.locator('[data-form-note]')).toContainText('stored in the EU');
    await fillValid(page);
    await submit(page).click();

    await expect(status(page)).toContainText('your message has been sent');
    expect(headers['apikey']).toBe(TEST_SUPABASE.supabaseKey);
    expect(headers['authorization']).toBe(`Bearer ${TEST_SUPABASE.supabaseKey}`);
    expect(headers['prefer']).toBe('return=minimal');
    expect(payload).toEqual({
      name: 'Maria Georgiou',
      email: 'maria@example.org',
      organization: 'Coastal Research Lab',
      topic: 'research',
      message: 'We would like to discuss joint testing of fiber samples.',
      page: '/',
    });
    await expect(page.locator('#cf-name')).toHaveValue('');
  });

  test('recognises a duplicate rejected by the database', async ({ page }) => {
    await page.route(SUPABASE_INSERT, (route) =>
      route.fulfill({
        status: 400,
        contentType: 'application/json',
        body: JSON.stringify({ code: 'P0001', message: 'Duplicate enquiry' }),
      }),
    );
    await openWithConfig(page, TEST_SUPABASE, '/#contact');
    await fillValid(page);
    await submit(page).click();
    await expect(status(page)).toContainText('We already have this message');
  });

  test('reports a failed delivery honestly and keeps the message', async ({ page }) => {
    await page.route(SUPABASE_INSERT, (route) => route.fulfill({ status: 503, body: 'unavailable' }));
    await openWithConfig(page, TEST_SUPABASE, '/#contact');
    await fillValid(page);
    await submit(page).click();
    await expect(status(page)).toContainText('could not be sent');
    await expect(page.locator('#cf-message')).toHaveValue(/joint testing/);
    await expect(submit(page)).toBeEnabled();
  });

  test('silently drops submissions that fill the spam trap', async ({ page }) => {
    let requests = 0;
    await page.route(SUPABASE_INSERT, (route) => {
      requests++;
      return route.fulfill({ status: 201, body: '' });
    });
    await openWithConfig(page, TEST_SUPABASE, '/#contact');
    await fillValid(page);
    await page.locator('#cf-website').fill('spam', { force: true });
    await submit(page).click();
    await page.waitForTimeout(300);
    expect(requests).toBe(0);
  });
});

test.describe('contact form — email fallback', () => {
  test('builds a pre-filled email draft and explains that nothing was sent', async ({ page }) => {
    await openWithConfig(page, { email: 'team@example.com' }, '/#contact');
    await expect(submit(page)).toHaveText(/Compose email/);
    await fillValid(page);
    await submit(page).click();

    await expect(status(page)).toContainText('Your email app should open now');
    await expect(status(page)).toContainText('Nothing has been sent yet');
    const href = (await page.locator('[data-contact-form]').getAttribute('data-mailto')) ?? '';
    expect(href).toMatch(/^mailto:team@example\.com\?subject=/);
    const url = new URL(href);
    expect(url.searchParams.get('subject')).toBe('[POSIDONIA website] Research collaboration — Maria Georgiou');
    expect(url.searchParams.get('body')).toContain('Organization: Coastal Research Lab');
  });
});

test.describe('partnership audience switcher', () => {
  test('switches audiences with the keyboard and preselects the form topic', async ({ page }) => {
    await openWithConfig(page, TEST_SUPABASE, '/#partner');
    const tabs = page.getByRole('tab');
    await expect(tabs).toHaveCount(5);
    await expect(tabs.first()).toHaveAttribute('aria-selected', 'true');
    await expect(page.locator('#panel-investors')).toBeVisible();
    await expect(page.locator('#panel-research')).toBeHidden();

    await tabs.first().focus();
    await page.keyboard.press('ArrowRight');
    await expect(tabs.nth(1)).toBeFocused();
    await expect(tabs.nth(1)).toHaveAttribute('aria-selected', 'true');
    await expect(page.locator('#panel-research')).toBeVisible();

    await page.locator('#panel-research').getByRole('link', { name: 'Start a conversation' }).click();
    await expect(page.locator('#cf-topic')).toHaveValue('research');
  });
});
