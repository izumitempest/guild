import { expect, test } from '@playwright/test';
import { PROJECTS, PROJECT_PAGES } from './helpers.js';

for (const path of PROJECT_PAGES) {
  const slug = path.replace(/^\/projects\//, '').replace(/\/$/, '');
  const expected = PROJECTS[slug];

  test(`${path} declares its identity and signature section`, async ({ page }) => {
    await page.goto(path);

    // The identity hook drives the accent variant.
    await expect(page.locator('html')).toHaveAttribute('data-project', slug);

    // Name in the h1.
    const h1 = await page.locator('h1').innerText();
    expect(h1).toContain(expected.name);

    // Timeline separates creator-authored from imported activity.
    const kinds = await page.locator('.timeline__kind').allInnerTexts();
    expect(kinds.length).toBeGreaterThan(0);
    const origins = await page
      .locator('.timeline__item')
      .evaluateAll((items) => items.map((i) => i.className));
    expect(origins.some((c) => c.includes('origin-creator'))).toBe(true);
    expect(origins.some((c) => c.includes('origin-github'))).toBe(true);
  });
}

test('each project page carries a different accent from the same system', async ({ page }) => {
  const accents = {};
  for (const path of PROJECT_PAGES) {
    await page.goto(path);
    accents[path] = await page.evaluate(
      () => getComputedStyle(document.querySelector('.btn-primary')).backgroundColor,
    );
  }
  const values = Object.values(accents);
  expect(new Set(values).size).toBe(PROJECT_PAGES.length);
});

test('subscribe form tags each project with its own identifier', async ({ page }) => {
  for (const path of PROJECT_PAGES) {
    await page.goto(path);
    const slug = path.replace(/^\/projects\//, '').replace(/\/$/, '');
    const form = page.locator('form.subscribe__form');
    await expect(form.locator('input[name="tag"]')).toHaveAttribute(
      'value',
      `guild-phase0-${slug}`,
    );
    await expect(form.locator('input[name="embed"]')).toHaveAttribute('value', '1');
  }
});
