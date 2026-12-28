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
 *   SITE_URL            absolute base URL used for canonical and og:url links.
 *                       Defaults to the placeholder https://guild.example until
 *                       the real domain is decided (open question Q2).
 *   SUBSCRIBE_ENDPOINT  not supported yet. Set it and the build refuses, because
 *                       the provider integration does not exist (open question Q1).
 */
import { cp, mkdir, readFile, rm, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import { loadProjects } from './lib/data.mjs';
import { esc } from './lib/html.mjs';
import { projectIndex, renderSections } from './lib/sections.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const DIST = path.join(ROOT, 'dist');

const SITE_URL = (process.env.SITE_URL ?? 'https://guild.example').replace(/\/+$/, '');
const SUBSCRIBE_ENDPOINT = process.env.SUBSCRIBE_ENDPOINT ?? null;

const CSS_ORDER = ['tokens.css', 'base.css', 'components.css', 'project.css', 'index.css'];

async function read(rel) {
  return readFile(path.join(ROOT, rel), 'utf8');
}

/** Replace {{token}} markers with escaped values. Throws if any are left. */
function fillTokens(html, tokens, label) {
  let out = html.replace(/\{\{(\w+)\}\}/g, (_match, name) => {
    if (!Object.hasOwn(tokens, name)) {
      throw new Error(`${label}: template uses {{${name}}} but no value was provided`);
    }
    return esc(tokens[name]);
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
  const canonical = `${SITE_URL}/projects/${project.slug}/`;
  const title = `${project.name} — ${project.tagline}`;
  return {
    slug: project.slug,
    name: project.name,
    title,
    description: project.description[0] ?? project.tagline,
    canonical,
    og_title: `${project.name} — ${project.tagline}`,
    og_description: project.tagline,
    og_image: `${SITE_URL}/assets/og/${project.slug}.png`,
    accent: project.accent,
  };
}

async function buildPages(projects, pageTemplate, indexTemplate) {
  let built = 0;

  for (const project of projects) {
    const sections = renderSections(project, { subscribeEndpoint: SUBSCRIBE_ENDPOINT });
    let html = fillSections(pageTemplate, sections, `projects/${project.slug}`);
    html = fillTokens(html, pageTokens(project), `projects/${project.slug}`);
    const outDir = path.join(DIST, 'projects', project.slug);
    await mkdir(outDir, { recursive: true });
    await writeFile(path.join(outDir, 'index.html'), html);
    built += 1;
  }

  let index = fillSections(indexTemplate, { projects: projectIndex(projects) }, 'index');
  index = fillTokens(index, { site_url: SITE_URL }, 'index');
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
  if (SUBSCRIBE_ENDPOINT !== null) {
    throw new Error(
      'SUBSCRIBE_ENDPOINT is set but no provider integration exists yet (open question Q1).',
    );
  }

  const projects = await loadProjects(path.join(ROOT, 'data', 'projects'));
  const [pageTemplate, indexTemplate] = await Promise.all([
    read('templates/page.html'),
    read('templates/index.html'),
  ]);

  await rm(DIST, { recursive: true, force: true });
  await mkdir(DIST, { recursive: true });

  // Fonts live in assets/fonts, so one copy brings them along. site.css sits
  // in dist/assets/ next to them and refers to them as fonts/<file>.
  await cp(path.join(ROOT, 'assets'), path.join(DIST, 'assets'), { recursive: true });
  await buildCss();
  const pages = await buildPages(projects, pageTemplate, indexTemplate);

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
