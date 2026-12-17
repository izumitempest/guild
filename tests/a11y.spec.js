import { expect, test } from '@playwright/test';
import { AxeBuilder } from '@axe-core/playwright';
import { PAGES, VIEWPORTS, trackConsoleErrors } from './helpers.js';

for (const scheme of ['dark', 'light']) {
  for (const path of PAGES) {
    test(`${path} has no critical or serious axe violations (${scheme})`, async ({ browser }) => {
      const context = await browser.newContext({ colorScheme: scheme });
      const page = await context.newPage();
      await page.goto(path);
      const results = await new AxeBuilder({ page })
        .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'best-practice'])
        .analyze();
      const blocking = results.violations.filter((v) => ['critical', 'serious'].includes(v.impact));
      expect(blocking.map((v) => `${v.id}: ${v.nodes.map((n) => n.target).join(', ')}`)).toEqual(
        [],
      );
      await context.close();
    });
  }
}

function contrastToolkit() {
  const lum = (rgb) => {
    const [r, g, b] = rgb.map((c) => {
      const s = c / 255;
      return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
    });
    return 0.2126 * r + 0.7152 * g + 0.0722 * b;
  };
  const parse = (value) =>
    value
      .match(/\d+(\.\d+)?/g)
      .slice(0, 3)
      .map(Number);
  return (fg, bg) => {
    const [a, b] = [lum(parse(fg)), lum(parse(bg))].sort((x, y) => y - x);
    return (a + 0.05) / (b + 0.05);
  };
}

test('light and dark themes keep text contrast at or above 4.5:1', async ({ page }) => {
  await page.goto('/projects/ferroline/');

  for (const theme of ['dark', 'light']) {
    await page.evaluate((t) => document.documentElement.setAttribute('data-theme', t), theme);
    // The body has a colour transition; sample only after it settles.
    await page.waitForTimeout(400);

    const samples = await page.evaluate(() => {
      const pick = (selector) => getComputedStyle(document.querySelector(selector)).color;
      const surface = (selector) =>
        getComputedStyle(document.querySelector(selector)).backgroundColor;
      return {
        lede: [pick('.lede'), getComputedStyle(document.body).backgroundColor],
        timelineKind: [pick('.timeline__kind'), getComputedStyle(document.body).backgroundColor],
        link: [pick('.text-link'), getComputedStyle(document.body).backgroundColor],
        terminalText: [pick('.terminal .t-plain'), surface('.showcase__frame')],
        terminalDim: [pick('.terminal .t-dim'), surface('.showcase__frame')],
        glanceTerm: [pick('.glance__term'), surface('.glance')],
      };
    });

    const ratio = contrastToolkit();
    for (const [key, [fg, bg]] of Object.entries(samples)) {
      const value = ratio(fg, bg);
      expect(value, `${theme}/${key} (${fg} on ${bg})`).toBeGreaterThanOrEqual(4.5);
    }
  }
});

test('focus-visible styling lands on the subscribe input', async ({ page }) => {
  await page.goto('/projects/ferroline/');
  const input = page.locator('#sub-email');
  await input.focus();
  const shadow = await input.evaluate((el) => {
    const s = getComputedStyle(el);
    return { border: s.borderColor, box: s.boxShadow };
  });
  expect(shadow.border).toBeTruthy();
  expect(shadow.box).not.toBe('none');
});

test('mobile layout stacks the hero and never overflows sideways', async ({ page }) => {
  await page.setViewportSize(VIEWPORTS.mobile);
  await page.goto('/projects/ferroline/');

  const columns = await page
    .locator('.project-hero__grid')
    .evaluate((el) => getComputedStyle(el).gridTemplateColumns);
  expect(columns.split(' ').length).toBe(1);

  const overflow = await page.evaluate(
    () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
  );
  expect(overflow).toBeLessThanOrEqual(0);
});

test('reduced motion collapses transition durations', async ({ browser }) => {
  const context = await browser.newContext({ reducedMotion: 'reduce' });
  const page = await context.newPage();
  const errors = trackConsoleErrors(page);
  await page.goto('/projects/ferroline/');

  const durations = await page.locator('.subscribe__input').evaluate((el) =>
    getComputedStyle(el)
      .transitionDuration.split(',')
      .map((v) => parseFloat(v.trim())),
  );
  for (const seconds of durations) {
    expect(seconds).toBeLessThanOrEqual(0.01);
  }

  await context.close();
  expect(errors).toEqual([]);
});
