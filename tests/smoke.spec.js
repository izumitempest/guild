import { expect, test } from '@playwright/test';
import { PAGES, trackConsoleErrors } from './helpers.js';

for (const path of PAGES) {
  test(`${path} renders with core chrome and no console errors`, async ({ page }) => {
    const errors = trackConsoleErrors(page);
    const response = await page.goto(path);
    expect(response?.ok()).toBe(true);

    await expect(page.locator('main#main')).toBeVisible();
    await expect(page.locator('header.masthead')).toBeVisible();
    await expect(page.locator('footer.site-footer')).toBeVisible();

    // Exactly one h1 per page.
    await expect(page.locator('h1')).toHaveCount(1);

    // The shared illustrative notice must be present — pages are pre-launch examples.
    await expect(page.locator('.notice-strip')).toBeVisible();

    // Illustration notice has no raw partial markers or unresolved tokens.
    const html = await page.content();
    expect(html).not.toContain('@@partial');
    expect(html).not.toContain('{{SUBSCRIBE_SOURCE}}');

    expect(errors).toEqual([]);
  });
}

test('skip link is the first focusable element and targets main', async ({ page }) => {
  await page.goto('/');
  await page.keyboard.press('Tab');
  const focused = page.locator(':focus');
  await expect(focused).toHaveClass(/skip-link/);
  await expect(focused).toHaveAttribute('href', '#main');
});

test('theme toggle flips the color scheme and persists the choice', async ({ page }) => {
  await page.goto('/');
  await expect(page.locator('html')).not.toHaveAttribute('data-theme', /.*/);

  const toggle = page.locator('#theme-toggle');
  // Playwright emulates prefers-color-scheme: light by default.
  await expect(toggle).toHaveAttribute('aria-pressed', 'true');

  const before = await page.evaluate(() => getComputedStyle(document.body).backgroundColor);

  await toggle.click();
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
  await expect(toggle).toHaveAttribute('aria-pressed', 'false');

  // The body has a colour transition (220ms); sample only after it settles.
  await page.waitForFunction(
    (previous) => getComputedStyle(document.body).backgroundColor !== previous,
    before,
  );
  const after = await page.evaluate(() => getComputedStyle(document.body).backgroundColor);
  expect(after).not.toBe(before);

  // The choice survives a reload.
  await page.reload();
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
});
