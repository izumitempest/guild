import { AxeBuilder } from '@axe-core/playwright';
import { expect, test } from '@playwright/test';
import {
  DOCUMENT_PATHS,
  PAGES,
  PROJECT_PATHS,
  measureSidewaysOverflow,
  sampleProjects,
} from './helpers.js';
import { VIEWPORTS } from './helpers.js';

for (const path of PAGES) {
  for (const [device, viewport] of Object.entries(VIEWPORTS)) {
    test(`${path} renders at ${device} (${viewport.width}x${viewport.height}) without sideways scrolling`, async ({
      page,
    }) => {
      const errors = [];
      page.on('console', (msg) => msg.type() === 'error' && errors.push(msg.text()));
      page.on('pageerror', (err) => errors.push(String(err)));

      await page.setViewportSize(viewport);
      const response = await page.goto(path);
      expect(response?.ok(), `status ${response?.status()}`).toBe(true);

      await expect(page.locator('h1')).toHaveCount(1);
      await expect(page.locator('h1')).toBeVisible();
      // Sample pages carry the sample banner; real pages carry a pre-launch banner.
      if (path === '/' || path.startsWith('/projects/')) {
        await expect(page.locator('.sample-banner')).toBeVisible();
        await expect(page.locator('.prelaunch-banner')).toHaveCount(0);
      } else {
        await expect(page.locator('.prelaunch-banner')).toBeVisible();
        await expect(page.locator('.sample-banner')).toHaveCount(0);
      }
      await expect(page.locator('header.masthead')).toBeVisible();
      await expect(page.locator('footer.site-footer')).toBeVisible();

      const overflow = await page.evaluate(measureSidewaysOverflow);
      expect(
        overflow.px,
        `page is wider than the viewport (${overflow.element})`,
      ).toBeLessThanOrEqual(1);

      const html = await page.content();
      expect(html).not.toContain('{{');
      expect(html).not.toContain('@@section');

      expect(errors).toEqual([]);
    });
  }
}

test('the overflow check itself notices content that sticks out', async ({ page }) => {
  await page.goto('/');
  expect((await page.evaluate(measureSidewaysOverflow)).px).toBeLessThanOrEqual(1);

  await page.evaluate(() => {
    const wide = document.createElement('div');
    wide.className = 'too-wide-for-testing';
    wide.style.width = '40px';
    wide.style.marginLeft = '100vw';
    document.body.appendChild(wide);
  });
  const after = await page.evaluate(measureSidewaysOverflow);
  expect(after.px).toBeGreaterThan(20);
  expect(after.element).toContain('too-wide-for-testing');
});

test('the skip link is the first thing that receives keyboard focus', async ({ page }) => {
  await page.goto('/projects/ferroline/');
  await page.keyboard.press('Tab');
  await expect(page.locator(':focus')).toHaveClass(/skip-link/);
  await expect(page.locator(':focus')).toHaveAttribute('href', '#main');
});

test('sample pages tell search engines to stay away', async ({ page }) => {
  await page.goto('/projects/ferroline/');
  await expect(page.locator('meta[name="robots"]')).toHaveAttribute('content', 'noindex, nofollow');
});

test('creator-written and GitHub-imported timeline entries look different', async ({ page }) => {
  await page.goto('/projects/ferroline/');
  const creator = page.locator('.tl__entry--creator .tl__marker').first();
  const github = page.locator('.tl__entry--github .tl__marker').first();
  await expect(creator).toHaveCount(1);
  await expect(github).toHaveCount(1);

  const [creatorStyle, githubStyle] = await Promise.all([
    creator.evaluate((el) => getComputedStyle(el).backgroundColor),
    github.evaluate((el) => getComputedStyle(el).backgroundColor),
  ]);
  expect(creatorStyle, 'creator marker should be filled').not.toBe(githubStyle);

  await expect(page.locator('.tl__entry--creator .tl__origin').first()).toContainText(
    'by the creator',
  );
  await expect(page.locator('.tl__entry--github .tl__origin').first()).toContainText('GitHub');
});

test('the activity summary shows release, activity and logs as three separate facts', async ({
  page,
}) => {
  await page.goto('/projects/ferroline/');
  const labels = await page.locator('.pulse__label').allTextContents();
  expect(labels.map((label) => label.trim().toLowerCase())).toEqual([
    'latest release',
    'last activity',
    'development logs',
  ]);
});

// A separator that ends a line ("2 contributors ·" and then a new line) is a
// small typographic fault that is easy to miss. Rows that can wrap therefore
// either have no separators or hide them on narrow screens.
for (const [device, viewport] of Object.entries(VIEWPORTS)) {
  test(`wrapped metadata rows leave no separator hanging at ${device}`, async ({ page }) => {
    await page.setViewportSize(viewport);

    await page.goto('/projects/ferroline/');
    const counts = page.locator('.tl__counts li');
    await expect(counts).toHaveCount(3);
    // The row is a list for assistive technology, but it is shown as a plain
    // row: no bullets, and aligned with the title above it.
    const row = await page
      .locator('.tl__counts')
      .first()
      .evaluate((el) => {
        const style = getComputedStyle(el);
        const title = el.closest('.tl__body').querySelector('.tl__title');
        return {
          marker: style.listStyleType,
          padding: style.paddingLeft,
          left: el.getBoundingClientRect().left,
          titleLeft: title.getBoundingClientRect().left,
        };
      });
    expect(row.marker).toBe('none');
    expect(row.padding).toBe('0px');
    expect(Math.abs(row.left - row.titleLeft)).toBeLessThan(1);
    for (const count of await counts.all()) {
      const box = await count.evaluate((el) => {
        const style = getComputedStyle(el);
        return {
          height: el.getBoundingClientRect().height,
          lineHeight: parseFloat(style.lineHeight),
          after: getComputedStyle(el, '::after').content,
          right: el.getBoundingClientRect().right,
          limit: document.documentElement.clientWidth,
        };
      });
      // A count is never broken across lines and carries no separator.
      expect(box.height, 'a count wraps onto a second line').toBeLessThan(box.lineHeight * 1.5);
      expect(box.after, 'separator after a count').toBe('none');
      expect(box.right, 'a count runs past the viewport').toBeLessThanOrEqual(box.limit);
    }

    for (const path of ['/', '/privacy/', '/subscriptions/']) {
      await page.goto(path);
      const separators = page.locator('.doc__kicker .sep, .project-index__meta .sep');
      const narrow = viewport.width < 720;
      for (const separator of await separators.all()) {
        if (narrow) await expect(separator).toBeHidden();
        else await expect(separator).toBeVisible();
      }
    }
  });
}

test('the email form is ready to use and points at the notices', async ({ page }) => {
  await page.goto('/projects/ferroline/');
  const form = page.locator('form.subscribe__form');
  await expect(form).toHaveAttribute('method', 'post');
  await expect(form).toHaveAttribute('action', '/api/subscribe');
  await expect(form.locator('input[name="email"]')).toBeEnabled();
  await expect(form.locator('button[type="submit"]')).toBeEnabled();
  await expect(form.locator('input[name="project"]')).toHaveValue('ferroline');
  await expect(page.locator('.subscribe__hint a[href="/subscriptions/"]')).toBeVisible();
  await expect(page.locator('.subscribe__hint a[href="/privacy/"]')).toBeVisible();
});

test('a project with no repository says it is manually maintained', async ({ page }) => {
  const manual = sampleProjects().find((project) => project.repository === null);
  test.skip(!manual, 'no sample project without a repository in this build');
  await page.goto(`/projects/${manual.slug}/`);
  await expect(page.locator('.pulse__label').nth(1)).toHaveText('Last updated');
  await expect(page.locator('#maintenance-title')).toHaveText('Maintenance');
  await expect(page.locator('#repository-title')).toHaveCount(0);
  await expect(page.locator('.section--repository .notice').first()).toContainText(
    'Manually maintained',
  );
});

test('a project whose repository is archived shows that separately from its status', async ({
  page,
}) => {
  const archived = sampleProjects().find((project) => project.repository?.archived);
  test.skip(!archived, 'no sample project with an archived repository in this build');
  await page.goto(`/projects/${archived.slug}/`);
  await expect(page.locator('.rows__row', { hasText: 'status' })).toContainText(
    'Archived on GitHub',
  );
});

test('an address that does not exist gets a real 404 page', async ({ page }) => {
  const errors = [];
  page.on('console', (msg) => msg.type() === 'error' && errors.push(msg.text()));
  page.on('pageerror', (err) => errors.push(String(err)));

  const response = await page.goto('/no-such-page/');
  expect(response?.status()).toBe(404);
  await expect(page.locator('h1')).toHaveText('There is no page at this address');
  await expect(page.locator('header.masthead')).toBeVisible();
  await expect(page.locator('footer.site-footer')).toBeVisible();
  await expect(page.locator('main a.btn[href="/"]')).toBeVisible();
  await expect(page.locator('meta[name="robots"]')).toHaveAttribute('content', 'noindex, nofollow');
  await expect(page.locator('link[rel="canonical"]')).toHaveCount(0);

  const accessibility = await new AxeBuilder({ page })
    .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'])
    .analyze();
  const serious = accessibility.violations.filter(({ impact }) =>
    ['critical', 'serious'].includes(impact),
  );
  expect(serious).toEqual([]);
  // The browser notes the 404 status itself in the console. That is the only
  // message allowed: nothing else on the page may fail.
  expect(errors.filter((message) => !message.includes('404'))).toEqual([]);
});

test('no page has critical or serious accessibility violations', async ({ page }) => {
  for (const path of PAGES) {
    await page.goto(path);
    // WCAG 2.0 and 2.1, level A and AA.
    const results = await new AxeBuilder({ page })
      .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'])
      .analyze();
    const serious = results.violations.filter(
      (violation) => violation.impact === 'critical' || violation.impact === 'serious',
    );
    expect(serious, `${path}: ${serious.map((v) => v.id).join(', ')}`).toEqual([]);
  }
});

test('the home page lists every sample project and marks each as a sample', async ({ page }) => {
  await page.goto('/');
  const items = page.locator('.project-index__item');
  const built = PROJECT_PATHS.length;
  await expect(items).toHaveCount(built);
  await expect(page.locator('.project-index__state')).toHaveText(
    PROJECT_PATHS.map(() => 'sample page'),
  );
});

test('text that comes from data is never rendered as markup', async ({ page }) => {
  await page.goto('/projects/ferroline/');
  // No sample project carries markup, so the page must not contain injected elements.
  await expect(page.locator('main script')).toHaveCount(0);
  await expect(page.locator('main h1')).toHaveText('Ferroline');
});

test('every page links to the privacy and subscription notices in its footer', async ({ page }) => {
  for (const path of PAGES) {
    await page.goto(path);
    const footer = page.locator('footer.site-footer');
    await expect(footer.locator('a[href="/privacy/"]'), path).toHaveText('Privacy');
    await expect(footer.locator('a[href="/subscriptions/"]'), path).toContainText('Email');
  }
});

test('the notices are real pages that say they are drafts', async ({ page }) => {
  for (const path of DOCUMENT_PATHS) {
    const response = await page.goto(path);
    expect(response?.ok(), `${path} status ${response?.status()}`).toBe(true);
    await expect(page.locator('h1')).toHaveCount(1);
    await expect(page.locator('.doc__status')).toContainText('This is a draft');
    // Facts that are not decided yet are marked in the text, not invented.
    const marked = await page.locator('.doc__body em', { hasText: 'to be confirmed' }).count();
    expect(marked, `${path} should mark undecided facts`).toBeGreaterThan(0);
  }
});
