#!/usr/bin/env node
/**
 * Render one social preview card (1200x630 PNG) per project.
 *
 * The card is an HTML page styled with the same fonts and colours as the site,
 * screenshotted with Playwright. Keeping it as HTML means the cards follow
 * the design when it changes.
 *
 * Usage: npm run build:og:p0   (run after build:p0; writes assets/og/<slug>.png)
 */
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import { mkdir } from 'node:fs/promises';
import { chromium } from 'playwright-core';

import { loadProjects, STATUSES } from './lib/data.mjs';
import { esc } from './lib/html.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const FONTS = path.join(ROOT, 'assets', 'fonts');
const OUT = path.join(ROOT, 'assets', 'og');
const WIDTH = 1200;
const HEIGHT = 630;

/* Same face as the brand mark used in the page templates. */
const MARK = `<svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
  <path d="M3.5 21V11.5C3.5 7.36 6.6 4 10.5 4h3c3.9 0 7 3.36 7 7.5V21" stroke="currentColor" stroke-width="1.7" stroke-linecap="square"/>
  <path d="M7.5 21v-8M16.5 21v-8M7.5 13h9" stroke="currentColor" stroke-width="1.7"/>
  <path d="M3.5 21h17" stroke="currentColor" stroke-width="1.7" stroke-linecap="square"/>
</svg>`;

function htmlFor(project) {
  const accent = project.accent;
  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<style>
  @font-face { font-family: Fraunces; src: url('file://${FONTS}/fraunces-latin.woff2') format('woff2'); font-weight: 300 700; }
  @font-face { font-family: Inter; src: url('file://${FONTS}/inter-latin.woff2') format('woff2'); font-weight: 400 700; }
  @font-face { font-family: 'JetBrains Mono'; src: url('file://${FONTS}/jetbrains-mono-latin.woff2') format('woff2'); font-weight: 400 600; }
  * { margin: 0; box-sizing: border-box; }
  html, body { width: ${WIDTH}px; height: ${HEIGHT}px; overflow: hidden; }
  body {
    background: #14110e;
    color: #ece7dc;
    font-family: Inter, system-ui, sans-serif;
    display: grid;
    grid-template-columns: minmax(0, 1fr) 300px;
    gap: 40px;
    padding: 64px 64px 56px;
    position: relative;
  }
  /* Timeline motif along the bottom edge: filled markers are creator
     updates, hollow ones are repository activity, as on the page. */
  .rail {
    position: absolute; left: 64px; right: 64px; bottom: 40px; height: 1px;
    background: #3b372f;
  }
  .rail i {
    position: absolute; top: -6px; width: 13px; height: 13px; border-radius: 50%;
    border: 2px solid #918c80; background: #14110e;
  }
  .rail i.f { background: ${accent}; border-color: ${accent}; }
  .copy { display: flex; flex-direction: column; min-width: 0; padding-bottom: 36px; }
  .kicker {
    font-family: 'JetBrains Mono', monospace; font-size: 17px; color: ${accent};
    margin-bottom: 22px; display: flex; align-items: center; gap: 14px; white-space: nowrap;
  }
  .kicker .dot { width: 9px; height: 9px; border-radius: 50%; background: ${accent}; }
  .kicker .sep { color: #6f6a5f; }
  .name {
    font-family: Fraunces, Georgia, serif; font-size: 96px; font-weight: 580; line-height: 1;
    letter-spacing: -0.03em; font-variation-settings: 'opsz' 144;
    margin-bottom: 22px; overflow-wrap: anywhere;
  }
  .tagline { font-size: 28px; line-height: 1.35; color: #a8a293; max-width: 34ch; }
  .sample {
    position: absolute; top: 64px; right: 64px;
    font-family: 'JetBrains Mono', monospace; font-size: 13px; letter-spacing: 0.08em;
    text-transform: uppercase; color: #6f6a5f;
  }
  .tile {
    align-self: center; justify-self: end;
    width: 300px; height: 300px; border-radius: 48px;
    background: color-mix(in oklab, ${accent} 13%, transparent);
    border: 1px solid color-mix(in oklab, ${accent} 45%, transparent);
    color: color-mix(in oklab, ${accent}, white 16%);
    font-family: Fraunces, Georgia, serif; font-size: 170px; font-weight: 560; line-height: 1;
    display: grid; place-items: center; padding-bottom: 14px;
  }
  .brandline {
    position: absolute; left: 64px; bottom: 68px;
    display: flex; align-items: center; gap: 12px;
    font-family: 'JetBrains Mono', monospace; font-size: 15px; color: #918c80;
  }
  .brandline svg { width: 20px; height: 20px; color: ${accent}; }
  .brandline b { color: #ece7dc; font-weight: 500; }
</style>
</head>
<body>
  <div class="copy">
    <p class="kicker">
      <span class="dot"></span>
      <span>${esc(project.category)}</span>
      <span class="sep">/</span>
      <span>${esc(STATUSES[project.status])}</span>
    </p>
    <h1 class="name">${esc(project.name)}</h1>
    <p class="tagline">${esc(project.tagline)}</p>
  </div>
  <div class="tile" aria-hidden="true">${esc(project.name.slice(0, 1))}</div>
  ${project.sample ? '<span class="sample">Sample page</span>' : ''}
  <div class="brandline">${MARK}<span><b>Guild</b> · project history, made public</span></div>
  <div class="rail" aria-hidden="true">
    <i class="f" style="left: 0"></i><i style="left: 18%"></i><i class="f" style="left: 44%"></i><i style="left: 71%"></i><i class="f" style="right: 0"></i>
  </div>
</body>
</html>`;
}

export async function renderOgImages() {
  const projects = await loadProjects(path.join(ROOT, 'data', 'projects'));
  await mkdir(OUT, { recursive: true });
  const browser = await chromium.launch();
  try {
    const page = await browser.newPage({ viewport: { width: WIDTH, height: HEIGHT } });
    for (const project of projects) {
      await page.setContent(htmlFor(project), { waitUntil: 'load' });
      await page.evaluate(() => document.fonts.ready);
      await page.screenshot({
        path: path.join(OUT, `${project.slug}.png`),
        clip: { x: 0, y: 0, width: WIDTH, height: HEIGHT },
      });
    }
  } finally {
    await browser.close();
  }
  return projects.map((project) => path.join(OUT, `${project.slug}.png`));
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const files = await renderOgImages();
  for (const file of files) console.log(`rendered ${path.relative(ROOT, file)}`);
}
