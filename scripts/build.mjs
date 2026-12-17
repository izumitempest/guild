#!/usr/bin/env node
/**
 * Guild Phase 0 static build.
 *
 * Replaces `<!-- @@partial: name -->` markers in src/pages with the contents
 * of src/partials/name.html, copies assets, and emits a noindex `_headers`
 * file unless PUBLIC_RELEASE=1 is set in the environment.
 *
 * Fails loudly on any unresolved marker — a page that ships with a raw
 * marker is a broken page.
 */
import { cp, mkdir, readFile, rm, writeFile, readdir } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const SRC = path.join(root, 'src');
const DIST = path.join(root, 'dist');
const PUBLIC_RELEASE = process.env.PUBLIC_RELEASE === '1';

const read = (p) => readFile(p, 'utf8');

async function buildHeaders() {
  const lines = PUBLIC_RELEASE ? [] : ['/*', '  X-Robots-Tag: noindex, nofollow', ''];
  await writeFile(path.join(DIST, '_headers'), lines.join('\n'));
}

async function resolvePage(html, file) {
  const partialPattern = /<!--\s*@@partial:\s*([a-z0-9-]+)\s*-->/gi;
  let resolved = html;
  for (const match of html.matchAll(partialPattern)) {
    const name = match[1];
    const partialPath = path.join(SRC, 'partials', `${name}.html`);
    if (!existsSync(partialPath)) {
      throw new Error(`${file}: unresolved partial "${name}" (expected ${partialPath})`);
    }
    resolved = resolved.replace(match[0], await read(partialPath));
  }
  if (/@@partial/.test(resolved)) {
    throw new Error(`${file}: unresolved partial marker remains after expansion`);
  }

  // Page tokens. The subscribe form derives the project slug from the page's
  // location: src/pages/projects/<slug>/index.html -> <slug>.
  const slug = file.replace(/^projects\//, '').replace(/\/index\.html$/, '');
  resolved = resolved.replaceAll('{{SUBSCRIBE_SOURCE}}', slug);

  const leftover = resolved.match(/{{\w+}}/);
  if (leftover) {
    throw new Error(`${file}: unresolved token "${leftover[0]}" after expansion`);
  }
  return resolved;
}

async function buildPages() {
  const pagesDir = path.join(SRC, 'pages');
  const entries = await readdir(pagesDir, { recursive: true, withFileTypes: true });
  let built = 0;
  for (const entry of entries) {
    if (!entry.isFile() || !entry.name.endsWith('.html')) continue;
    const srcFile = path.join(entry.parentPath ?? entry.path, entry.name);
    const rel = path.relative(pagesDir, srcFile);
    const outFile = path.join(DIST, rel);
    const html = await resolvePage(await read(srcFile), rel);
    await mkdir(path.dirname(outFile), { recursive: true });
    await writeFile(outFile, html);
    built += 1;
  }
  return built;
}

async function concatCss() {
  const order = ['tokens.css', 'base.css', 'components.css', 'pages.css', 'projects.css'];
  const parts = [];
  for (const file of order) {
    parts.push(await read(path.join(SRC, 'styles', file)));
  }
  await mkdir(path.join(DIST, 'assets'), { recursive: true });
  await writeFile(path.join(DIST, 'assets', 'site.css'), parts.join('\n'));
}

async function main() {
  await rm(DIST, { recursive: true, force: true });
  await mkdir(DIST, { recursive: true });

  for (const dir of ['assets', 'scripts']) {
    const src = path.join(SRC, dir);
    if (existsSync(src)) await cp(src, path.join(DIST, dir), { recursive: true });
  }

  await concatCss();
  const pages = await buildPages();
  await buildHeaders();

  console.log(`Built ${pages} page(s) into dist/ (PUBLIC_RELEASE=${PUBLIC_RELEASE})`);
}

main().catch((err) => {
  console.error(err.message ?? err);
  process.exit(1);
});
