import { readdirSync, readFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

/* Read the sample project data so tests know what the build should contain. */

const dataDir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../data/projects');

export function sampleProjects() {
  return readdirSync(dataDir)
    .filter((name) => name.endsWith('.json'))
    .map((name) => JSON.parse(readFileSync(path.join(dataDir, name), 'utf8')));
}

/** Pages that exist in the current build. Read from the build output so the
    layout test fixture is covered when the build includes it. */
function builtProjectPaths() {
  const index = path.resolve(
    path.dirname(fileURLToPath(import.meta.url)),
    '../dist/projects-index.json',
  );
  return JSON.parse(readFileSync(index, 'utf8')).map((slug) => `/projects/${slug}/`);
}

export const PROJECT_PATHS = builtProjectPaths();

/** Real (non-sample) pages. */
export const DOCUMENT_PATHS = ['/privacy/', '/subscriptions/'];

export const PAGES = ['/', ...PROJECT_PATHS, ...DOCUMENT_PATHS];

/* The five sizes every page is checked at. */
export const VIEWPORTS = {
  desktop: { width: 1440, height: 900 },
  laptop: { width: 1280, height: 800 },
  tablet: { width: 768, height: 1024 },
  mobile: { width: 390, height: 844 },
  'small mobile': { width: 360, height: 800 },
};

export const WIDTHS = Object.fromEntries(
  Object.entries(VIEWPORTS).map(([name, viewport]) => [name, viewport.width]),
);
