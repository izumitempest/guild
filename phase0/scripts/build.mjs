#!/usr/bin/env node
/**
 * Guild Phase 0 static build (restart).
 *
 * Reads one JSON file per project from data/projects, renders each project
 * page from templates/page.html, and writes everything to dist/.
 *
 * Fails loudly on unresolved markers, leftover tokens or invalid data. A page
 * that ships with a raw marker in it is a broken page.
 *
 * Environment:
 *   SITE_URL                 optional absolute base URL for canonical and social
 *                            links. When unset those tags are left out.
 *   GUILD_EXTRA_PROJECT_DIR  optional directory of extra project files, used
 *                            only for layout testing (see tests/fixtures).
 */
import { cp, mkdir, readdir, readFile, rm, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import { loadProjects } from './lib/data.mjs';
import { esc } from './lib/html.mjs';
import { headLinks, projectIndex, renderSections } from './lib/sections.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const DIST = path.join(ROOT, 'dist');

// The public address of the site. Left unset, the build leaves canonical and
// social URLs out rather than invent a domain. Set it when deploying:
//   SITE_URL=https://your-preview-url.example npm run build:p0
const SITE_URL = (process.env.SITE_URL ?? '').replace(/\/+$/, '');

const CSS_ORDER = [
  'tokens.css',
  'base.css',
  'components.css',
  'project.css',
  'index.css',
  'document.css',
];

/* Standalone pages in templates/pages. Every file there must have an entry
   here so it gets a real title and description. */
const DOCUMENTS = {
  privacy: {
    title: 'Privacy notice — Guild',
    description:
      'What this pre-launch Guild site does with information when you visit it or follow a project by email.',
  },
  subscriptions: {
    title: 'Following a project by email — Guild',
    description:
      'How email following works on Guild: confirmation first, no account needed, unsubscribe in one click.',
  },
};

async function read(rel) {
  return readFile(path.join(ROOT, rel), 'utf8');
}

/** The year a build runs in, for the footer. Rebuilt sites never show a stale year. */
const BUILD_YEAR = String(new Date().getUTCFullYear());

/** Replace {{token}} markers with escaped values. Throws if any are left. */
function fillTokens(html, tokens, label) {
  const values = { year: BUILD_YEAR, ...tokens };
  let out = html.replace(/\{\{(\w+)\}\}/g, (_match, name) => {
    if (!Object.hasOwn(values, name)) {
      throw new Error(`${label}: template uses {{${name}}} but no value was provided`);
    }
    return esc(values[name]);
  });
  const leftover = out.match(/\{\{\w+\}\}/);
  if (leftover) throw new Error(`${label}: unresolved token "${leftover[0]}"`);
  return out;
}

/** Replace <!-- @@section:name --> markers with rendered HTML. */
function fillSections(html, sections, label) {
  let out = html.replace(/<!--\s*@@section:\s*([a-z-]+)\s*-->/g, (_match, name) => {
    if (!Object.hasOwn(sections, name)) {
      throw new Error(`${label}: template requests section "${name}" which was not rendered`);
    }
    return sections[name];
  });
  if (/@@section/.test(out)) throw new Error(`${label}: unresolved section marker remains`);
  return out;
}

function pageTokens(project) {
  return {
    slug: project.slug,
    name: project.name,
    title: `${project.name} — ${project.tagline}`,
    description: project.description[0] ?? project.tagline,
    accent: project.accent,
  };
}

function pageHead(project) {
  return headLinks({
    siteUrl: SITE_URL,
    path: `/projects/${project.slug}/`,
    title: `${project.name} — ${project.tagline}`,
    description: project.tagline,
    image: `/assets/og/${project.slug}.png`,
  });
}

async function buildDocuments(documentTemplate) {
  const pagesDir = path.join(ROOT, 'templates', 'pages');
  const names = (await readdir(pagesDir))
    .filter((name) => name.endsWith('.html'))
    .map((name) => name.replace(/\.html$/, ''))
    .sort();

  let built = 0;
  for (const name of names) {
    const meta = DOCUMENTS[name];
    if (!meta) {
      throw new Error(`templates/pages/${name}.html has no entry in DOCUMENTS in build.mjs`);
    }
    const body = await readFile(path.join(pagesDir, `${name}.html`), 'utf8');
    const head = headLinks({ siteUrl: SITE_URL, path: `/${name}/`, ...meta });
    let html = fillSections(documentTemplate, { head, page: body }, name);
    html = fillTokens(html, meta, name);
    const outDir = path.join(DIST, name);
    await mkdir(outDir, { recursive: true });
    await writeFile(path.join(outDir, 'index.html'), html);
    built += 1;
  }
  return built;
}

/** The page a host shows for an address that does not exist. Cloudflare Pages
 * answers 200 with the home page for unknown addresses unless there is a
 * 404.html; with one, it answers 404 with this page. The Node adapter serves
 * the same file. */
async function buildNotFound(documentTemplate) {
  const body = await read('templates/not-found.html');
  const meta = {
    title: 'Page not found — Guild',
    description: 'There is no page at this address.',
  };
  // No canonical or social address: a page that does not exist has none.
  let html = fillSections(documentTemplate, { head: '', page: body }, '404');
  html = fillTokens(html, meta, '404');
  await writeFile(path.join(DIST, '404.html'), html);
}

async function buildPages(projects, pageTemplate, indexTemplate, documentTemplate) {
  let built = 0;

  for (const project of projects) {
    const sections = { head: pageHead(project), ...renderSections(project) };
    let html = fillSections(pageTemplate, sections, `projects/${project.slug}`);
    html = fillTokens(html, pageTokens(project), `projects/${project.slug}`);
    const outDir = path.join(DIST, 'projects', project.slug);
    await mkdir(outDir, { recursive: true });
    await writeFile(path.join(outDir, 'index.html'), html);
    built += 1;
  }

  built += await buildDocuments(documentTemplate);
  await buildNotFound(documentTemplate);

  const indexHead = headLinks({
    siteUrl: SITE_URL,
    path: '/',
    title: 'Guild — a public home for every software project',
    description:
      'Identity, development history and release activity for each project, in one public page.',
  });
  let index = fillSections(
    indexTemplate,
    { head: indexHead, projects: projectIndex(projects) },
    'index',
  );
  index = fillTokens(index, {}, 'index');
  await writeFile(path.join(DIST, 'index.html'), index);
  built += 1;

  return built;
}

async function buildCss() {
  const parts = [];
  for (const file of CSS_ORDER) parts.push(await read(path.join('styles', file)));
  await mkdir(path.join(DIST, 'assets'), { recursive: true });
  await writeFile(path.join(DIST, 'assets', 'site.css'), parts.join('\n'));
}

async function main() {
  if (!SITE_URL) {
    console.warn('SITE_URL is not set: canonical and social URLs are left out of the pages.');
  }
  const projects = await loadProjects(path.join(ROOT, 'data', 'projects'));
  // Test fixtures (long names, many entries) can be added for layout checks.
  // They are never part of a normal build.
  if (process.env.GUILD_EXTRA_PROJECT_DIR) {
    const extra = await loadProjects(path.resolve(ROOT, process.env.GUILD_EXTRA_PROJECT_DIR));
    for (const project of extra) {
      if (projects.some((existing) => existing.slug === project.slug)) {
        throw new Error(`duplicate slug "${project.slug}" in GUILD_EXTRA_PROJECT_DIR`);
      }
      projects.push(project);
    }
    console.warn(`GUILD_EXTRA_PROJECT_DIR is set: including ${extra.length} test project(s).`);
  }
  const [pageTemplate, indexTemplate, documentTemplate] = await Promise.all([
    read('templates/page.html'),
    read('templates/index.html'),
    read('templates/document.html'),
  ]);

  await rm(DIST, { recursive: true, force: true });
  await mkdir(DIST, { recursive: true });

  // Fonts live in assets/fonts, so one copy brings them along. site.css sits
  // in dist/assets/ next to them and refers to them as fonts/<file>.
  await cp(path.join(ROOT, 'assets'), path.join(DIST, 'assets'), { recursive: true });
  await buildCss();
  const pages = await buildPages(projects, pageTemplate, indexTemplate, documentTemplate);

  // A plain list of the projects that were built, for tools and tests.
  await writeFile(
    path.join(DIST, 'projects-index.json'),
    `${JSON.stringify(
      projects.map((project) => project.slug),
      null,
      2,
    )}\n`,
  );

  // Every Phase 0 page uses sample data, so every page stays out of search
  // indexes. This is removed only when real project pages replace the samples.
  await writeFile(
    path.join(DIST, '_headers'),
    ['/*', '  X-Robots-Tag: noindex, nofollow', ''].join('\n'),
  );

  console.log(
    `Built ${pages} page(s) into dist/ (${projects.length} sample project${projects.length === 1 ? '' : 's'})`,
  );
}

main().catch((error) => {
  console.error(`Build failed: ${error.message}`);
  process.exit(1);
});
