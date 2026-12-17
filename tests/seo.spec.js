import { expect, test } from '@playwright/test';
import { readFile } from 'node:fs/promises';
import { PAGES } from './helpers.js';

for (const path of PAGES) {
  test(`${path} stays unindexed until the launch window`, async ({ page }) => {
    await page.goto(path);
    await expect(page.locator('meta[name="robots"]')).toHaveAttribute(
      'content',
      'noindex, nofollow',
    );
    await expect(page.locator('link[rel="canonical"]')).toHaveAttribute('href', /^https:\/\//);
  });
}

test('open graph metadata is complete on the Ferroline page', async ({ page }) => {
  await page.goto('/projects/ferroline/');
  const meta = (property) => page.locator(`meta[property="${property}"]`).getAttribute('content');

  expect(await meta('og:title')).toBe('Ferroline — stacked diff review in the terminal');
  expect(await meta('og:type')).toBe('website');
  expect(await meta('og:site_name')).toBe('Guild');
  expect(await meta('og:url')).toBe('https://guild.pages.dev/projects/ferroline/');
});

test('staging build ships the noindex response header config', async () => {
  // dist/_headers is the Cloudflare Pages header config (applied on deploy).
  const headers = await readFile('dist/_headers', 'utf8');
  expect(headers).toContain('X-Robots-Tag: noindex');
});

test('every internal link resolves to a real page', async ({ page, request }) => {
  for (const path of PAGES) {
    await page.goto(path);
    const hrefs = await page.evaluate(() =>
      [...document.querySelectorAll('a[href]')]
        .map((a) => a.getAttribute('href'))
        .filter((href) => href && href.startsWith('/') && !href.startsWith('//')),
    );
    for (const href of new Set(hrefs)) {
      const response = await request.get(href);
      expect(response.status(), `${path} -> ${href}`).toBeLessThan(400);
    }
  }
});
