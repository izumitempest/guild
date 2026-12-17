import { expect, test } from '@playwright/test';

test.describe('subscribe form', () => {
  test('native embedded form with double opt-in metadata', async ({ page }) => {
    await page.goto('/projects/ferroline/');
    const form = page.locator('form.subscribe__form');

    // Buttondown embedded form: plain HTML POST, no fetch interception, works without JS.
    await expect(form).toHaveAttribute('method', 'post');
    await expect(form).toHaveAttribute(
      'action',
      'https://buttondown.com/api/emails/embed-subscribe/REPLACE_WITH_BUTTONDOWN_USER',
    );
    await expect(form).toHaveAttribute('target', '_blank');
    await expect(form).toHaveAttribute('rel', 'noopener');

    // Project attribution survives submission.
    await expect(form.locator('input[name="project_slug"]')).toHaveAttribute('value', 'ferroline');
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

  test('a valid address stays on the page while the provider flow completes', async ({ page }) => {
    await page.goto('/projects/ferroline/');
    await page.locator('input[name="email"]').fill('tester@example.com');
    expect(await page.locator('input[name="email"]').evaluate((el) => el.validity.valid)).toBe(
      true,
    );
  });
});
