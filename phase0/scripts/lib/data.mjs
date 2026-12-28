/* Loading and validating project data. The build fails loudly on data that
   does not match the shape the page expects, instead of rendering a broken
   page. */

import { readdir, readFile } from 'node:fs/promises';
import path from 'node:path';

import { parseDate } from './format.mjs';

export const STATUSES = {
  planning: 'Planning',
  in_development: 'In development',
  active: 'Active',
  maintenance: 'Maintenance',
  completed: 'Completed',
  archived: 'Archived',
};

/** Timeline kinds and where they come from. Creator kinds are written by the
    project owner. GitHub kinds are imported from the connected repository. */
export const TIMELINE_KINDS = {
  dev_log: { label: 'Development log', origin: 'creator' },
  milestone: { label: 'Milestone', origin: 'creator' },
  announcement: { label: 'Announcement', origin: 'creator' },
  release: { label: 'Repository release', origin: 'github' },
  changelog: { label: 'Changelog updated', origin: 'github' },
  activity: { label: 'Repository activity', origin: 'github' },
};

const HEX_COLOUR = /^#[0-9a-f]{6}$/;
const SLUG = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

class DataError extends Error {}

function fail(file, message) {
  throw new DataError(`${path.basename(file)}: ${message}`);
}

function isPlainObject(value) {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function requireString(obj, field, file) {
  const value = obj[field];
  if (typeof value !== 'string' || value.trim() === '') {
    fail(file, `${field} must be a non-empty string`);
  }
  return value;
}

function requireDate(obj, field, file) {
  const value = obj[field];
  if (typeof value !== 'string') {
    fail(file, `${field} must be a date string`);
  }
  try {
    return parseDate(value, field);
  } catch (error) {
    fail(file, error.message);
  }
}

/** External links must be absolute https URLs. */
function optionalHttpsUrl(obj, field, file) {
  const value = obj[field];
  if (value === null || value === undefined) return null;
  let parsed;
  try {
    parsed = new URL(value);
  } catch {
    fail(file, `${field} is not a valid URL: ${value}`);
  }
  if (parsed.protocol !== 'https:') {
    fail(file, `${field} must use https: ${value}`);
  }
  return value;
}

function validateRepository(repo, file) {
  if (repo === null) return null;
  if (!isPlainObject(repo)) fail(file, 'repository must be an object or null');

  const owner = requireString(repo, 'owner', file);
  const name = requireString(repo, 'name', file);
  const url = optionalHttpsUrl(repo, 'url', file);
  const expected = `https://github.com/${owner}/${name}`;
  if (url !== expected) {
    fail(file, `repository.url should be ${expected}, got ${url}`);
  }

  const languages = repo.languages;
  if (!Array.isArray(languages) || languages.length === 0) {
    fail(file, 'repository.languages must be a non-empty array');
  }
  const total = languages.reduce((sum, lang) => {
    if (!isPlainObject(lang)) fail(file, 'repository.languages entries must be objects');
    requireString(lang, 'name', file);
    if (typeof lang.percent !== 'number' || lang.percent <= 0) {
      fail(file, `language ${lang.name}: percent must be a positive number`);
    }
    return sum + lang.percent;
  }, 0);
  if (Math.abs(total - 100) > 1) {
    fail(
      file,
      `repository.languages percentages add up to ${total.toFixed(1)}, expected about 100`,
    );
  }

  for (const field of ['stars', 'forks', 'contributors']) {
    if (!Number.isInteger(repo[field]) || repo[field] < 0) {
      fail(file, `repository.${field} must be a zero or positive integer`);
    }
  }
  if (typeof repo.archived !== 'boolean') fail(file, 'repository.archived must be true or false');
  requireString(repo, 'primary_language', file);

  return {
    owner,
    name,
    url,
    primary_language: repo.primary_language,
    languages,
    stars: repo.stars,
    forks: repo.forks,
    contributors: repo.contributors,
    archived: repo.archived,
    last_synced_on: requireDate(repo, 'last_synced_on', file),
    last_activity_on: requireDate(repo, 'last_activity_on', file),
  };
}

function validateRelease(release, index, file) {
  const where = `releases[${index}]`;
  if (!isPlainObject(release)) fail(file, `${where} must be an object`);
  const version = requireString(release, 'version', where);
  const url = optionalHttpsUrl(release, 'url', file);
  if (!url) fail(file, `${where}.url is required`);
  if (!Array.isArray(release.notes) || release.notes.some((n) => typeof n !== 'string')) {
    fail(file, `${where}.notes must be an array of strings`);
  }
  return {
    version,
    name: typeof release.name === 'string' ? release.name : null,
    published_on: requireDate(release, 'published_on', file),
    url,
    notes: release.notes,
  };
}

function validateTimelineEntry(entry, index, file) {
  const where = `timeline[${index}]`;
  if (!isPlainObject(entry)) fail(file, `${where} must be an object`);
  const kind = entry.kind;
  if (!Object.hasOwn(TIMELINE_KINDS, kind)) {
    fail(file, `${where}.kind "${kind}" is not one of ${Object.keys(TIMELINE_KINDS).join(', ')}`);
  }
  const result = {
    kind,
    date: requireDate(entry, 'date', file),
    title: requireString(entry, 'title', where),
    excerpt: typeof entry.excerpt === 'string' ? entry.excerpt : '',
    url: optionalHttpsUrl(entry, 'url', file),
  };

  if (kind === 'release') {
    if (typeof entry.version !== 'string') fail(file, `${where}.version is required for a release`);
    if (!result.url) fail(file, `${where}.url is required for a release`);
    result.version = entry.version;
  }
  if (kind === 'activity') {
    for (const field of ['days', 'commits', 'contributors']) {
      if (!Number.isInteger(entry[field]) || entry[field] < 0) {
        fail(file, `${where}.${field} must be a zero or positive integer`);
      }
      result[field] = entry[field];
    }
  }
  return result;
}

/** Validate one parsed project file. Returns a normalised object with Date
    instances in place of date strings. */
export function validateProject(raw, file = 'project.json') {
  if (!isPlainObject(raw)) fail(file, 'project must be a JSON object');

  const slug = requireString(raw, 'slug', file);
  if (!SLUG.test(slug)) fail(file, `slug "${slug}" must be lowercase words separated by hyphens`);
  if (raw.sample !== true) {
    fail(file, 'sample must be true. Phase 0 only builds labelled sample pages.');
  }

  const accent = requireString(raw, 'accent', file);
  if (!HEX_COLOUR.test(accent)) fail(file, `accent "${accent}" must be a #rrggbb colour`);

  if (!Object.hasOwn(STATUSES, raw.status)) {
    fail(file, `status "${raw.status}" is not one of ${Object.keys(STATUSES).join(', ')}`);
  }
  if (!Array.isArray(raw.tags) || raw.tags.length === 0) {
    fail(file, 'tags must be a non-empty array');
  }
  raw.tags.forEach((tag, i) => {
    if (typeof tag !== 'string' || tag.trim() === '')
      fail(file, `tags[${i}] must be a non-empty string`);
  });
  for (const field of ['description', 'capabilities']) {
    if (!Array.isArray(raw[field]) || raw[field].some((p) => typeof p !== 'string')) {
      fail(file, `${field} must be an array of strings`);
    }
  }
  if (!isPlainObject(raw.creator)) fail(file, 'creator must be an object');
  requireString(raw.creator, 'name', file);

  const repository = validateRepository(raw.repository, file);
  const releases = raw.releases.map((release, index) => validateRelease(release, index, file));
  const timeline = raw.timeline.map((entry, index) => validateTimelineEntry(entry, index, file));

  for (let i = 1; i < timeline.length; i += 1) {
    if (timeline[i].date > timeline[i - 1].date) {
      fail(file, `timeline must be sorted newest first: entry ${i} is newer than entry ${i - 1}`);
    }
  }
  for (let i = 1; i < releases.length; i += 1) {
    if (releases[i].published_on > releases[i - 1].published_on) {
      fail(file, `releases must be sorted newest first: entry ${i} is newer than entry ${i - 1}`);
    }
  }

  const asOf = requireDate(raw, 'as_of', file);
  const dated = [
    ['created_on', raw.created_on],
    ['published_on', raw.published_on],
    ...timeline.map((entry) => ['timeline entry', entry.date.toISOString().slice(0, 10)]),
    ...releases.map((release) => ['release', release.published_on.toISOString().slice(0, 10)]),
  ];
  for (const [label, value] of dated) {
    const date = requireDate({ [label]: value }, label, file);
    if (date > asOf) fail(file, `${label} date ${value} is after as_of ${raw.as_of}`);
  }
  if (repository) {
    for (const field of ['last_synced_on', 'last_activity_on']) {
      if (repository[field] > asOf) {
        fail(file, `repository.${field} is after as_of ${raw.as_of}`);
      }
    }
  }

  if (!Array.isArray(raw.screenshots)) fail(file, 'screenshots must be an array');

  return {
    slug,
    sample: true,
    name: raw.name,
    tagline: raw.tagline,
    description: raw.description,
    capabilities: raw.capabilities,
    category: raw.category,
    status: raw.status,
    tags: raw.tags,
    accent,
    website_url: optionalHttpsUrl(raw, 'website_url', file),
    documentation_url: optionalHttpsUrl(raw, 'documentation_url', file),
    created_on: requireDate(raw, 'created_on', file),
    published_on: requireDate(raw, 'published_on', file),
    as_of: asOf,
    creator: { name: raw.creator.name, bio: raw.creator.bio ?? '' },
    repository,
    releases,
    timeline,
    screenshots: raw.screenshots.map((shot, index) => {
      if (!isPlainObject(shot) || typeof shot.caption !== 'string') {
        fail(file, `screenshots[${index}].caption must be a string`);
      }
      return { caption: shot.caption };
    }),
  };
}

/** Read every .json file in dir and return validated projects sorted by name. */
export async function loadProjects(dir) {
  const files = (await readdir(dir)).filter((name) => name.endsWith('.json')).sort();
  const projects = [];
  for (const name of files) {
    const file = path.join(dir, name);
    let parsed;
    try {
      parsed = JSON.parse(await readFile(file, 'utf8'));
    } catch (error) {
      fail(file, `invalid JSON: ${error.message}`);
    }
    try {
      projects.push(validateProject(parsed, file));
    } catch (error) {
      if (!(error instanceof DataError)) throw error;
      fail(file, error.message.replace(/^.*?\.json: /, ''));
    }
  }
  const slugs = new Set();
  for (const project of projects) {
    if (slugs.has(project.slug)) fail(dir, `duplicate slug "${project.slug}"`);
    slugs.add(project.slug);
  }
  return projects;
}
