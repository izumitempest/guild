import { expect, test } from '@playwright/test';

const BUTTONDOWN_URL =
  'https://buttondown.com/api/emails/embed-subscribe/REPLACE_WITH_BUTTONDOWN_USER';

test.describe('subscribe form', () => {
  test('native embedded form with Buttondown documented fields', async ({ page }) => {
    await page.goto('/projects/ferroline/');
    const form = page.locator('form.subscribe__form');

    // Buttondown embedded form: plain HTML POST, no fetch interception, works without JS.
    await expect(form).toHaveAttribute('method', 'post');
    await expect(form).toHaveAttribute('action', BUTTONDOWN_URL);
    await expect(form).toHaveAttribute('target', '_blank');
    await expect(form).toHaveAttribute('rel', 'noopener');

    // Documented embed fields: the embed flag and the per-project tag.
    await expect(form.locator('input[name="embed"]')).toHaveAttribute('value', '1');
    await expect(form.locator('input[name="tag"]')).toHaveAttribute(
      'value',
      'guild-phase0-ferroline',
    );
    await expect(form.locator('input[name="email"]')).toHaveAttribute('type', 'email');
    const emailRequired = await form.locator('input[name="email"]').evaluate((el) => el.required);
    expect(emailRequired).toBe(true);

    // Copy states the double opt-in promise.
    await expect(page.locator('.subscribe__hint')).toContainText('confirmation link');
    await expect(page.locator('.subscribe__note')).toContainText('unsubscribe');
  });

  test('submitting an empty address is rejected by the browser', async ({ page }) => {
    await page.goto('/projects/ferroline/');
    const submit = page.locator('button[type="submit"]');
    await submit.click();
    const invalid = await page.locator('input[name="email"]').evaluate((el) => el.validity.valid);
    expect(invalid).toBe(false);
  });

  test('a valid address is accepted by the browser', async ({ page }) => {
    await page.goto('/projects/ferroline/');
    await page.locator('input[name="email"]').fill('tester@example.com');
    expect(await page.locator('input[name="email"]').evaluate((el) => el.validity.valid)).toBe(
      true,
    );
  });
});

test.describe('subscribe submission (provider request intercepted)', () => {
  test('form posts the documented payload to Buttondown', async ({ context }) => {
    const page = await context.newPage();

    const captured = [];
    await context.route('https://buttondown.com/**', async (route) => {
      captured.push({
        url: route.request().url(),
        method: route.request().method(),
        payload: route.request().postData(),
      });
      await route.fulfill({ status: 200, body: 'stubbed embed response' });
    });

    await page.goto('/projects/ferroline/');
    await page.locator('input[name="email"]').fill('tester@example.com');

    const [popup] = await Promise.all([
      page.waitForEvent('popup'),
      page.locator('button[type="submit"]').click(),
    ]);
    await popup.waitForLoadState();

    expect(captured).toHaveLength(1);
    expect(captured[0].method).toBe('POST');
    expect(captured[0].url).toBe(BUTTONDOWN_URL);
    expect(captured[0].payload).toContain('email=tester%40example.com');
    expect(captured[0].payload).toContain('embed=1');
    expect(captured[0].payload).toContain('tag=guild-phase0-ferroline');

    await page.close();
  });

  test('submission is native HTML and does not depend on JavaScript', async ({ browser }) => {
    const context = await browser.newContext({ javaScriptEnabled: false });
    const page = await context.newPage();

    const captured = [];
    await context.route('https://buttondown.com/**', async (route) => {
      captured.push({ method: route.request().method(), payload: route.request().postData() });
      await route.fulfill({ status: 200, body: 'stubbed embed response' });
    });

    await page.goto('/projects/ferroline/');
    await page.locator('input[name="email"]').fill('tester@example.com');

    const [popup] = await Promise.all([
      page.waitForEvent('popup'),
      page.locator('button[type="submit"]').click(),
    ]);
    await popup.waitForLoadState();

    expect(captured).toHaveLength(1);
    expect(captured[0].payload).toContain('embed=1');
    expect(captured[0].payload).toContain('tag=guild-phase0-ferroline');

    await context.close();
  });
});
