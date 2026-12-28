#!/usr/bin/env node
/**
 * Capture screenshots for a visual review.
 *
 * Starts the test server (the built site plus the real email endpoint with a
 * stand-in for Buttondown), then saves, for every page and five screen sizes:
 *   - a viewport screenshot (what a visitor sees first), and
 *   - a full-page screenshot.
 * It also saves the email form's states. Output goes to
 * artifacts/visual-qa/<date>/ with a manifest.json.
 *
 * Usage: node phase0/scripts/capture-visual-qa.mjs [--date 2026-12-28] [--only /projects/x/]
 *
 * With GUILD_EXTRA_PROJECT_DIR set, the build includes the stress-test
 * fixture, and it is captured too.
 */
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import { chromium } from 'playwright-core';

import { createButtondownStub, createTestServer } from '../tests/support/server.mjs';
import { measureSidewaysOverflow } from '../tests/helpers.js';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const REPO = path.resolve(ROOT, '..');
const PORT = 4190;
const BASE = `http://127.0.0.1:${PORT}`;

export const VIEWPORTS = {
  'desktop-1440x900': { width: 1440, height: 900 },
  'laptop-1280x800': { width: 1280, height: 800 },
  'tablet-768x1024': { width: 768, height: 1024 },
  'mobile-390x844': { width: 390, height: 844 },
  'small-mobile-360x800': { width: 360, height: 800 },
};

async function listPages(only) {
  const index = JSON.parse(await readFile(path.join(ROOT, 'dist', 'projects-index.json'), 'utf8'));
  const pages = [
    '/',
    ...index.map((slug) => `/projects/${slug}/`),
    '/privacy/',
    '/subscriptions/',
    '/404.html',
  ];
  return only ? pages.filter((pathname) => only.includes(pathname)) : pages;
}

function fileName(pathname) {
  return pathname === '/'
    ? 'home'
    : pathname
        .replace(/^\/|\/$/g, '')
        .replace(/\.html$/, '')
        .replace(/\//g, '-');
}

async function captureForms(browser, outDir, manifest, captureInfo) {
  const page = await browser.newPage({ viewport: VIEWPORTS['desktop-1440x900'] });
  const cases = [
    ['ok@example.com', 'success'],
    ['taken@example.com', 'already-subscribed'],
    ['limited@example.com', 'rate-limited'],
    ['broken@example.com', 'provider-error'],
  ];
  for (const [email, name] of cases) {
    await page.goto(`${BASE}/projects/ferroline/`);
    await page.locator('input[name="ts"]').evaluate((el) => {
      el.value = String(Date.now() - 60_000);
    });
    await page.getByLabel('Email address').fill(email);
    await page.getByRole('button', { name: 'Follow by email' }).click();
    await page.locator('[data-subscribe-status]').waitFor({ state: 'visible' });
    const section = page.locator('section.subscribe');
    await section.screenshot({ path: path.join(outDir, `form-${name}-desktop.png`) });
    manifest.push({
      page: '/projects/ferroline/',
      state: `form ${name}`,
      viewport: 'desktop-1440x900',
      ...captureInfo,
      file: `form-${name}-desktop.png`,
    });
  }
  await page.setViewportSize(VIEWPORTS['mobile-390x844']);
  await page.goto(`${BASE}/projects/ferroline/`);
  await page.locator('input[name="ts"]').evaluate((el) => {
    el.value = String(Date.now() - 60_000);
  });
  await page.getByLabel('Email address').fill('broken@example.com');
  await page.getByRole('button', { name: 'Follow by email' }).click();
  await page.locator('[data-subscribe-status]').waitFor({ state: 'visible' });
  await page
    .locator('section.subscribe')
    .screenshot({ path: path.join(outDir, 'form-provider-error-mobile.png') });
  manifest.push({
    page: '/projects/ferroline/',
    state: 'form provider error',
    viewport: 'mobile-390x844',
    ...captureInfo,
    file: 'form-provider-error-mobile.png',
  });
  await page.close();

  // The status page a visitor without JavaScript sees.
  const context = await browser.newContext({
    javaScriptEnabled: false,
    viewport: VIEWPORTS['desktop-1440x900'],
  });
  const plain = await context.newPage();
  await plain.goto(`${BASE}/projects/ferroline/`);
  await plain.getByLabel('Email address').fill('ok@example.com');
  await Promise.all([
    plain.waitForURL((url) => url.pathname === '/api/subscribe'),
    plain.getByRole('button', { name: 'Follow by email' }).click(),
  ]);
  await plain.screenshot({ path: path.join(outDir, 'status-page-no-javascript-desktop.png') });
  manifest.push({
    page: '/api/subscribe',
    state: 'status page without JavaScript',
    viewport: 'desktop-1440x900',
    ...captureInfo,
    file: 'status-page-no-javascript-desktop.png',
  });
  await context.close();
}

async function main() {
  // --only /a/,/b/ limits the capture to those pages.
  const only = process.argv.includes('--only')
    ? process.argv[process.argv.indexOf('--only') + 1].split(',')
    : null;
  const date = process.argv.includes('--date')
    ? process.argv[process.argv.indexOf('--date') + 1]
    : new Date().toISOString().slice(0, 10);
  const outDir = path.join(REPO, 'artifacts', 'visual-qa', date);
  await mkdir(outDir, { recursive: true });

  const standin = createButtondownStub();
  const server = createTestServer({ standin });
  await new Promise((resolve) => server.listen(PORT, resolve));

  const browser = await chromium.launch();
  // Recorded with every capture, so a review can say which browser produced it.
  const capturedWith = { browser: `Chromium ${browser.version()}` };
  const capturedAt = new Date().toISOString();
  const manifest = [];
  try {
    const pages = await listPages(only);
    for (const pathname of pages) {
      for (const [name, viewport] of Object.entries(VIEWPORTS)) {
        const page = await browser.newPage({ viewport });
        const errors = [];
        page.on('console', (msg) => msg.type() === 'error' && errors.push(msg.text()));
        page.on('pageerror', (err) => errors.push(String(err)));
        const failed = [];
        page.on(
          'response',
          (response) =>
            response.status() >= 400 &&
            failed.push(`${response.status()} ${new URL(response.url()).pathname}`),
        );
        await page.goto(`${BASE}${pathname}`, { waitUntil: 'networkidle' });
        await page.evaluate(() => document.fonts.ready);
        const base = `${fileName(pathname)}-${name}`;
        await page.screenshot({ path: path.join(outDir, `${base}-viewport.png`) });
        await page.screenshot({ path: path.join(outDir, `${base}-full.png`), fullPage: true });
        const { px: overflow, element: overflowElement } =
          await page.evaluate(measureSidewaysOverflow);
        const height = await page.evaluate(() => document.documentElement.scrollHeight);
        manifest.push({
          page: pathname,
          viewport: name,
          capturedAt,
          ...capturedWith,
          file: `${base}-viewport.png`,
          full: `${base}-full.png`,
          sidewaysOverflowPx: Math.round(overflow * 10) / 10,
          sidewaysOverflowElement: overflowElement || undefined,
          pageHeightPx: height,
          consoleErrors: errors,
          failedRequests: failed,
        });
        await page.close();
      }
    }
    if (!only) await captureForms(browser, outDir, manifest, { capturedAt, ...capturedWith });
  } finally {
    await browser.close();
    await new Promise((resolve) => server.close(resolve));
  }

  // Merge with any earlier captures from the same day, so a --only run adds
  // to the record instead of replacing it.
  const manifestPath = path.join(outDir, 'manifest.json');
  let previous = [];
  try {
    previous = JSON.parse(await readFile(manifestPath, 'utf8'));
  } catch {
    // no earlier manifest
  }
  const key = (entry) => `${entry.page}|${entry.viewport}|${entry.state ?? ''}`;
  const merged = new Map(previous.map((entry) => [key(entry), entry]));
  for (const entry of manifest) merged.set(key(entry), entry);
  await writeFile(manifestPath, `${JSON.stringify([...merged.values()], null, 2)}\n`);
  const problems = [...merged.values()].filter(
    (entry) =>
      entry.sidewaysOverflowPx > 0 || entry.consoleErrors?.length || entry.failedRequests?.length,
  );
  console.log(`Captured ${manifest.length} screenshots into ${path.relative(REPO, outDir)}`);
  console.log(
    problems.length
      ? `Pages with overflow, console errors or failed requests: ${problems.length}`
      : 'No sideways overflow, console errors or failed requests on any captured page.',
  );
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
