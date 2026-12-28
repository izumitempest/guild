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

export const PROJECT_PATHS = sampleProjects().map((project) => `/projects/${project.slug}/`);

/** Real (non-sample) pages. */
export const DOCUMENT_PATHS = ['/privacy/', '/subscriptions/'];

export const PAGES = ['/', ...PROJECT_PATHS, ...DOCUMENT_PATHS];

export const WIDTHS = { mobile: 390, tablet: 820, desktop: 1440 };
