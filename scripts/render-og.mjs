#!/usr/bin/env node
/**
 * Render the five Open Graph images (1200x630) from one HTML template.
 * Usage: npm run build:og   (requires the font files already in src/assets/fonts)
 */
import { readFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { chromium } from '@playwright/test';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const FONTS = path.join(root, 'src/assets/fonts');
const OUT = path.join(root, 'src/assets/og');
const WIDTH = 1200;
const HEIGHT = 630;

const PROJECTS = JSON.parse(await readFile(path.join(root, 'src/og/projects.json'), 'utf8'));

function motif(motif, accent) {
  if (motif === 'terminal') {
    return `
      <div class="motif motif--terminal" aria-hidden="true">
        <pre>$ ferroline review --stack feat/dual-writer
  stack 6 commits
  1/6  refactor(idp): split token issuer
  2/6  test(idp): deterministic expiry</pre>
      </div>`;
  }
  if (motif === 'chart') {
    const bars = [34, 52, 41, 66, 47, 78, 58, 71, 44, 62, 55, 80, 49, 67]
      .map((h, i) => `<span style="height:${h}%" data-delay="${i}"></span>`)
      .join('');
    return `
      <div class="motif motif--chart" aria-hidden="true">
        <div class="bars">${bars}</div>
        <div class="chart-baseline"></div>
        <span class="chart-note">visitors · last 14 weeks</span>
      </div>`;
  }
  if (motif === 'wave') {
    return `
      <div class="motif motif--wave" aria-hidden="true">
        <svg viewBox="0 0 360 200" width="360" height="200">
          <circle cx="290" cy="52" r="26" fill="#f2e7cf" opacity="0.92"/>
          <path d="M0 120 C 45 96, 80 150, 125 118 S 205 86, 250 116 S 330 140, 360 112"
                fill="none" stroke="currentColor" stroke-width="3" opacity="0.95"/>
          <path d="M0 150 C 55 130, 90 172, 140 146 S 215 122, 265 148 S 335 168, 360 142"
                fill="none" stroke="currentColor" stroke-width="2" opacity="0.55"/>
          <path d="M0 178 C 60 158, 100 194, 150 172 S 225 152, 275 174 S 340 190, 360 168"
                fill="none" stroke="currentColor" stroke-width="2" opacity="0.28"/>
        </svg>
      </div>`;
  }
  if (motif === 'braces') {
    return `
      <div class="motif motif--braces" aria-hidden="true">
        <pre><span class="c-brace">t := loam.Tree{</span>
  Concurrent: true,
  Retries:     3,
<span class="c-brace">}</span>.
<span class="c-kw">Run</span>(ctx, t)</pre>
      </div>`;
  }
  if (motif === 'train') {
    return `
      <div class="motif motif--train" aria-hidden="true">
        <svg viewBox="0 0 360 180" width="360" height="180">
          <circle cx="52" cy="34" r="2.6" fill="#f2e7cf"/>
          <circle cx="128" cy="22" r="1.8" fill="#f2e7cf"/>
          <circle cx="200" cy="44" r="2.2" fill="#f2e7cf"/>
          <circle cx="300" cy="28" r="1.8" fill="#f2e7cf"/>
          <circle cx="258" cy="62" r="1.5" fill="#f2e7cf"/>
          <rect x="86" y="84" width="188" height="58" rx="14" fill="#2a2118" stroke="currentColor" stroke-width="2.4"/>
          <rect x="100" y="96" width="44" height="30" rx="6" fill="#d89a62" opacity="0.9"/>
          <rect x="154" y="96" width="44" height="30" rx="6" fill="#e8b98a" opacity="0.75"/>
          <rect x="208" y="96" width="44" height="30" rx="6" fill="#8a5a34" opacity="0.8"/>
          <circle cx="120" cy="150" r="9" fill="#140f0b" stroke="currentColor" stroke-width="2.2"/>
          <circle cx="242" cy="150" r="9" fill="#140f0b" stroke="currentColor" stroke-width="2.2"/>
          <path d="M20 168 h 340" stroke="currentColor" stroke-width="2" opacity="0.5"/>
        </svg>
      </div>`;
  }
  return '';
}

function htmlFor(project) {
  const accent = project.accent;
  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<style>
  @font-face { font-family: Fraunces; src: url('file://${FONTS}/fraunces-latin.woff2') format('woff2'); font-weight: 300 700; font-display: swap; }
  @font-face { font-family: Inter; src: url('file://${FONTS}/inter-latin.woff2') format('woff2'); font-weight: 400 700; font-display: swap; }
  @font-face { font-family: JetBrains Mono; src: url('file://${FONTS}/jetbrains-mono-latin.woff2') format('woff2'); font-weight: 400 600; font-display: swap; }
  * { margin: 0; box-sizing: border-box; }
  html, body { width: ${WIDTH}px; height: ${HEIGHT}px; }
  body {
    background: #14110e;
    color: #ece7dc;
    font-family: Inter, system-ui, sans-serif;
    display: grid;
    grid-template-columns: 1.15fr 0.85fr;
    align-items: center;
    gap: 30px;
    padding: 64px 60px 52px;
    position: relative;
    overflow: hidden;
  }
  body::before {
    content: '';
    position: absolute;
    inset: 0;
    background-image: radial-gradient(rgb(236 231 220 / 5%) 1px, transparent 1px);
    background-size: 26px 26px;
    mask-image: linear-gradient(180deg, transparent, #000 70%);
  }
  .copy { position: relative; max-width: 640px; }
  .kicker {
    font-family: 'JetBrains Mono', monospace;
    font-size: 17px;
    color: ${accent};
    letter-spacing: 0.02em;
    margin-bottom: 22px;
  }
  .name {
    font-family: Fraunces, Georgia, serif;
    font-size: 92px;
    font-weight: 580;
    line-height: 1;
    letter-spacing: -0.03em;
    font-variation-settings: 'opsz' 144;
    margin-bottom: 20px;
  }
  .tagline {
    font-size: 27px;
    line-height: 1.32;
    color: #a8a293;
    max-width: 30ch;
  }
  .rail {
    position: relative;
    align-self: stretch;
    display: flex;
    flex-direction: column;
    justify-content: space-between;
    padding-left: 26px;
    border-left: 1px solid #2b2822;
  }
  .brandline {
    font-family: 'JetBrains Mono', monospace;
    font-size: 15px;
    color: #6f6a5f;
    display: flex;
    justify-content: space-between;
    align-items: center;
  }
  .brandline svg { width: 20px; height: 20px; color: ${accent}; }
  .motif { flex: 1; display: flex; align-items: center; color: ${accent}; }
  .motif--terminal pre {
    font-family: 'JetBrains Mono', monospace;
    font-size: 13px;
    line-height: 1.9;
    color: #cfc9ba;
    white-space: pre;
    background: #100e0b;
    border: 1px solid #2b2822;
    border-radius: 14px;
    padding: 16px;
  }
  .motif--chart { width: 100%; position: relative; display: block; }
  .bars { display: flex; align-items: flex-end; gap: 8px; height: 240px; width: 100%; }
  .bars span { flex: 1; background: currentColor; border-radius: 3px 3px 0 0; opacity: 0.78; }
  .chart-baseline { height: 1px; background: #2b2822; margin-top: 10px; }
  .bars span:nth-child(6) { opacity: 1; }
  .chart-note {
    font-family: 'JetBrains Mono', monospace;
    font-size: 12px;
    color: #6f6a5f;
    margin-top: 10px;
    display: block;
  }
  .motif--braces pre {
    font-family: 'JetBrains Mono', monospace;
    font-size: 16px;
    line-height: 1.9;
    color: #cfc9ba;
    background: #100e0b;
    border: 1px solid #2b2822;
    border-radius: 14px;
    padding: 20px;
    white-space: pre;
  }
  .motif--braces .c-brace { color: ${accent}; }
  .motif--braces .c-kw { color: ${accent}; }
  .c-brace { color: ${accent}; }
  .c-kw { color: ${accent}; }
</style>
</head>
<body data-project="${project.slug}">
  <div class="copy">
    <p class="kicker">${project.kicker}</p>
    <h1 class="name">${project.name}</h1>
    <p class="tagline">${project.tagline}</p>
  </div>
  <div class="rail">
    ${motif(project.motif, accent)}
    <div class="brandline">
      <span>guild · project history, made public</span>
      <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
        <path d="M3.5 21V11.5C3.5 7.36 6.6 4 10.5 4h3c3.9 0 7 3.36 7 7.5V21" stroke="currentColor" stroke-width="1.8"/>
        <path d="M7.5 21v-8M16.5 21v-8M7.5 13h9M3.5 21h17" stroke="currentColor" stroke-width="1.8"/>
      </svg>
    </div>
  </div>
</body>
</html>`;
}

const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: WIDTH, height: HEIGHT } });

for (const project of PROJECTS) {
  await page.setContent(htmlFor(project), { waitUntil: 'networkidle' });
  await page.evaluate(() => document.fonts.ready);
  await page.screenshot({
    path: path.join(OUT, `${project.slug}.png`),
    clip: { x: 0, y: 0, width: WIDTH, height: HEIGHT },
  });
  console.log(`rendered ${project.slug}.png`);
}

await browser.close();
