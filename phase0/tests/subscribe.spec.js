import { expect, test } from '@playwright/test';

/* The email form, driven through the real endpoint. The server standing in for
   Buttondown answers from the part of the address before the @ (see
   tests/support/server.mjs), so no email is ever sent. */

const NOT_CONFIGURED = 'http://127.0.0.1:4175';

// The tests share one call log on the test server and each one clears it
// first, so they have to run one at a time.
test.describe.configure({ mode: 'serial' });

/* The endpoint refuses forms submitted within two seconds of the page
   loading, which a test otherwise always is. Age the timestamp the way a
   person who paused to type would have. */
async function pauseLikeAPerson(page) {
  await page.locator('input[name="ts"]').evaluate((el) => {
    el.value = String(Date.now() - 60_000);
  });
}

async function upstreamCalls(request) {
  const response = await request.get('/__test/calls');
  return response.json();
}

test.beforeEach(async ({ request }) => {
  await request.post('/__test/calls/reset');
});

test.describe('with JavaScript', () => {
  test('a new address is told to check its inbox and stays on the page', async ({ page }) => {
    const errors = [];
    page.on('console', (msg) => msg.type() === 'error' && errors.push(msg.text()));
    page.on('pageerror', (err) => errors.push(String(err)));
    await page.goto('/projects/ferroline/');

    await pauseLikeAPerson(page);
    await page.getByLabel('Email address').fill('ok@example.com');
    await page.getByRole('button', { name: 'Follow by email' }).click();

    const status = page.locator('[data-subscribe-status]');
    await expect(status).toBeVisible();
    await expect(status).toHaveClass(/form-status--ok/);
    await expect(status).toContainText('Check your inbox');
    await expect(status).toContainText('ok@example.com');
    await expect(status).toContainText(/not subscribed until you click/i);

    expect(page.url()).toContain('/projects/ferroline/');
    await expect(page.locator('form.subscribe__form')).toHaveAttribute('data-state', 'done');
    await expect(page.locator('form.subscribe__form .subscribe__fields')).toBeHidden();

    const [call] = await upstreamCalls(page.context().request);
    expect(call.path).toBe('/v1/subscribers');
    expect(call.hasAuth).toBe(true);
    expect(call.tags).toEqual(['project-ferroline']);
    expect(call.metadata.guild_project).toBe('ferroline');
    expect(errors).toEqual([]);
  });

  test('an address that already exists is told so', async ({ page }) => {
    await page.goto('/projects/ferroline/');
    await pauseLikeAPerson(page);
    await page.getByLabel('Email address').fill('taken@example.com');
    await page.getByRole('button', { name: 'Follow by email' }).click();
    const status = page.locator('[data-subscribe-status]');
    await expect(status).toHaveClass(/form-status--ok/);
    await expect(status).toContainText('Already on the list');
  });

  test('a failure on the provider side shows an error, keeps the form usable and allows a retry', async ({
    page,
  }) => {
    await page.goto('/projects/loam/');
    await pauseLikeAPerson(page);
    await page.getByLabel('Email address').fill('broken@example.com');
    await page.getByRole('button', { name: 'Follow by email' }).click();

    const status = page.locator('[data-subscribe-status]');
    await expect(status).toHaveClass(/form-status--error/);
    await expect(status).toContainText('We could not sign you up');
    await expect(status).toContainText('Nothing was saved');
    await expect(page.locator('form.subscribe__form')).toHaveAttribute('data-state', 'error');
    await expect(page.getByLabel('Email address')).toBeEnabled();
    await expect(page.getByRole('button', { name: 'Follow by email' })).toBeEnabled();
    await expect(status).toBeFocused();

    await pauseLikeAPerson(page);
    await page.getByLabel('Email address').fill('ok@example.com');
    await page.getByRole('button', { name: 'Follow by email' }).click();
    await expect(status).toHaveClass(/form-status--ok/);
    await expect(status).toContainText('Check your inbox');
  });

  test('a rate limit is reported as temporary', async ({ page }) => {
    await page.goto('/projects/ferroline/');
    await pauseLikeAPerson(page);
    await page.getByLabel('Email address').fill('limited@example.com');
    await page.getByRole('button', { name: 'Follow by email' }).click();
    const status = page.locator('[data-subscribe-status]');
    await expect(status).toHaveClass(/form-status--error/);
    await expect(status).toContainText('Too many sign-ups right now');
  });

  test('an empty or malformed address is stopped by the browser before anything is sent', async ({
    page,
  }) => {
    await page.goto('/projects/ferroline/');
    await page.getByRole('button', { name: 'Follow by email' }).click();
    await expect(page.locator('[data-subscribe-status]')).toBeHidden();
    await pauseLikeAPerson(page);
    await pauseLikeAPerson(page);
    await page.getByLabel('Email address').fill('not-an-email');
    await page.getByRole('button', { name: 'Follow by email' }).click();
    await expect(page.locator('[data-subscribe-status]')).toBeHidden();
    expect(await page.locator('input[name="email"]').evaluate((el) => el.validity.valid)).toBe(
      false,
    );
    expect(await upstreamCalls(page.context().request)).toEqual([]);
  });

  test('a bot that fills the hidden field is told nothing and nothing is sent', async ({
    page,
  }) => {
    await page.goto('/projects/ferroline/');
    await pauseLikeAPerson(page);
    await page.getByLabel('Email address').fill('ok@example.com');
    await page
      .locator('input[name="website"]')
      .evaluate((el) => (el.value = 'http://spam.example'));
    await page.getByRole('button', { name: 'Follow by email' }).click();
    await expect(page.locator('[data-subscribe-status]')).toContainText('Check your inbox');
    expect(await upstreamCalls(page.context().request)).toEqual([]);
  });

  test('the hidden field is not reachable by keyboard or shown to screen readers', async ({
    page,
  }) => {
    await page.goto('/projects/ferroline/');
    await page.getByLabel('Email address').focus();
    await page.keyboard.press('Tab');
    await expect(page.getByRole('button', { name: 'Follow by email' })).toBeFocused();
    await expect(page.locator('.honeypot')).toHaveAttribute('aria-hidden', 'true');
  });

  test('the page address and campaign parameters are forwarded for referral reporting', async ({
    page,
  }) => {
    await page.goto('/projects/ferroline/?utm_source=github&utm_medium=social');
    await pauseLikeAPerson(page);
    await page.getByLabel('Email address').fill('ok@example.com');
    await page.getByRole('button', { name: 'Follow by email' }).click();
    await expect(page.locator('[data-subscribe-status]')).toContainText('Check your inbox');
    const [call] = await upstreamCalls(page.context().request);
    expect(call.utm_source).toBe('github');
    expect(call.referrer_url).toContain('/projects/ferroline/');
  });

  test('the form can be completed with the keyboard alone', async ({ page }) => {
    await page.goto('/projects/ferroline/');
    await pauseLikeAPerson(page);
    await page.getByLabel('Email address').focus();
    await page.keyboard.type('ok@example.com');
    await page.keyboard.press('Enter');
    await expect(page.locator('[data-subscribe-status]')).toContainText('Check your inbox');
  });

  test('a refused tag does not stop the subscription', async ({ page }) => {
    await page.goto('/projects/ferroline/');
    await pauseLikeAPerson(page);
    await page.getByLabel('Email address').fill('tagplan@example.com');
    await page.getByRole('button', { name: 'Follow by email' }).click();
    await expect(page.locator('[data-subscribe-status]')).toContainText('Check your inbox');
    const calls = (await upstreamCalls(page.context().request)).filter(
      (call) => call.local === 'tagplan',
    );
    expect(calls).toHaveLength(2);
    expect(calls[0].tags).toEqual(['project-ferroline']);
    expect(calls[1].tags).toEqual([]);
  });
});

test.describe('without JavaScript', () => {
  test.use({ javaScriptEnabled: false });

  test('the form posts normally and lands on a status page', async ({ page }) => {
    await page.goto('/projects/ferroline/');
    await pauseLikeAPerson(page);
    await page.getByLabel('Email address').fill('ok@example.com');
    await Promise.all([
      page.waitForURL((url) => url.pathname === '/api/subscribe'),
      page.getByRole('button', { name: 'Follow by email' }).click(),
    ]);
    await expect(page.locator('h1')).toHaveText('Check your inbox');
    await expect(page.locator('main')).toContainText('ok@example.com');
    await expect(page.locator('main a.btn')).toHaveAttribute(
      'href',
      /\/projects\/ferroline\/#subscribe$/,
    );
    const [call] = await upstreamCalls(page.context().request);
    expect(call.tags).toEqual(['project-ferroline']);
  });

  test('an address that already exists lands on the "already on the list" page', async ({
    page,
  }) => {
    await page.goto('/projects/ferroline/');
    await pauseLikeAPerson(page);
    await page.getByLabel('Email address').fill('taken@example.com');
    await Promise.all([
      page.waitForURL((url) => url.pathname === '/api/subscribe'),
      page.getByRole('button', { name: 'Follow by email' }).click(),
    ]);
    await expect(page.locator('h1')).toHaveText('Already on the list');
  });

  test('a provider failure lands on an honest error page', async ({ page }) => {
    await page.goto('/projects/ferroline/');
    await pauseLikeAPerson(page);
    await page.getByLabel('Email address').fill('broken@example.com');
    await Promise.all([
      page.waitForURL((url) => url.pathname === '/api/subscribe'),
      page.getByRole('button', { name: 'Follow by email' }).click(),
    ]);
    await expect(page.locator('h1')).toHaveText('We could not sign you up');
    await expect(page.locator('main')).toContainText('Nothing was saved');
  });
});

test.describe('before the Buttondown account is connected', () => {
  test('the form says email is not connected yet and does not claim success', async ({ page }) => {
    await page.goto(`${NOT_CONFIGURED}/projects/ferroline/`);
    await pauseLikeAPerson(page);
    await page.getByLabel('Email address').fill('ok@example.com');
    await page.getByRole('button', { name: 'Follow by email' }).click();

    const status = page.locator('[data-subscribe-status]');
    await expect(status).toHaveClass(/form-status--error/);
    await expect(status).toContainText('Email following is not connected yet');
    await expect(status).not.toContainText('Check your inbox');
    await expect(page.getByRole('button', { name: 'Follow by email' })).toBeEnabled();
  });

  test('without JavaScript the status page says the same', async ({ browser }) => {
    const context = await browser.newContext({ javaScriptEnabled: false, baseURL: NOT_CONFIGURED });
    const page = await context.newPage();
    await page.goto('/projects/ferroline/');
    await pauseLikeAPerson(page);
    await page.getByLabel('Email address').fill('ok@example.com');
    await Promise.all([
      page.waitForURL((url) => url.pathname === '/api/subscribe'),
      page.getByRole('button', { name: 'Follow by email' }).click(),
    ]);
    await expect(page.locator('h1')).toHaveText('Email following is not connected yet');
    await context.close();
  });
});
