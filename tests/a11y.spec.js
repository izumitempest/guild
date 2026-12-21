import { expect, test } from '@playwright/test';
import { AxeBuilder } from '@axe-core/playwright';
import { PAGES, PROJECT_PAGES, VIEWPORTS, trackConsoleErrors } from './helpers.js';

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

for (const path of PROJECT_PAGES) {
  test(`light and dark themes keep text contrast at or above 4.5:1 ${path}`, async ({ page }) => {
    await page.goto(path);
    // Freeze colour transitions so samples are taken at the settled colours,
    // not mid-transition.
    await page.addStyleTag({
      content:
        '*, *::before, *::after { transition: none !important; animation: none !important; }',
    });

    for (const theme of ['dark', 'light']) {
      await page.evaluate((t) => document.documentElement.setAttribute('data-theme', t), theme);

      const samples = await page.evaluate(() => {
        const rgbOf = (value) => (value.match(/[\d.]+/g) ?? []).map(Number);
        // Composite alpha-blended background layers over body so contrast is
        // computed against the real backdrop, not 'transparent'.
        const effectiveBg = (el) => {
          const stack = [];
          let node = el;
          while (node) {
            stack.push(getComputedStyle(node).backgroundColor);
            if (node === document.body) break;
            node = node.parentElement;
          }
          let result = rgbOf(stack[stack.length - 1]);
          for (let i = stack.length - 2; i >= 0; i -= 1) {
            const t = rgbOf(stack[i]);
            const a = t.length >= 4 ? t[3] : 1;
            if (a === 0) continue;
            result = [0, 1, 2].map((j) => t[j] * a + result[j] * (1 - a));
          }
          return `rgb(${result.map(Math.round).join(' ')})`;
        };
        const out = {};
        const add = (key, selector) => {
          const el = document.querySelector(selector);
          if (!el) return;
          out[key] = [getComputedStyle(el).color, effectiveBg(el)];
        };
        add('lede', '.lede');
        add('timelineKind', '.timeline__kind');
        add('link', '.text-link');
        add('glanceTerm', '.glance__term');
        add('asideFoot', '.aside-card__foot');
        add('chip', '.chip');
        add('spotWindow', '.spot-table__window');
        add('monoMeta', '.mono.dim');
        add('terminalText', '.terminal .t-plain');
        add('terminalDim', '.terminal .t-dim');
        add('codeComment', '.codeblock .c-cm');
        return out;
      });

      const ratio = contrastToolkit();
      for (const [key, [fg, bg]] of Object.entries(samples)) {
        const value = ratio(fg, bg);
        expect(value, `${path} ${theme}/${key} (${fg} on ${bg})`).toBeGreaterThanOrEqual(4.5);
      }
    }
  });
}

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
