import { expect, test } from '@playwright/test';
import { readFile } from 'node:fs/promises';
import { PAGES, PROJECTS, PROJECT_PAGES } from './helpers.js';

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

test('open graph metadata is complete on every project page', async ({ page }) => {
  for (const path of PROJECT_PAGES) {
    const slug = path.replace(/^\/projects\//, '').replace(/\/$/, '');
    const meta = (property) => page.locator(`meta[property="${property}"]`).getAttribute('content');

    await page.goto(path);
    expect(await meta('og:title'), path).toBe(PROJECTS[slug].og);
    expect(await meta('og:type')).toBe('website');
    expect(await meta('og:site_name')).toBe('Guild');
    expect(await meta('og:url')).toBe(`https://guild.pages.dev${path}`);
    await expect(page.locator('meta[property="og:image"]')).toHaveAttribute(
      'content',
      `https://guild.pages.dev/assets/og/${slug}.png`,
    );
    await expect(page.locator('meta[property="og:image:width"]')).toHaveAttribute(
      'content',
      '1200',
    );
    await expect(page.locator('meta[property="og:image:height"]')).toHaveAttribute(
      'content',
      '630',
    );
  }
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
