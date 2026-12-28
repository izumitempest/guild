import assert from 'node:assert/strict';
import { readFile, readdir } from 'node:fs/promises';
import { readFileSync } from 'node:fs';
import path from 'node:path';
import test from 'node:test';
import { fileURLToPath } from 'node:url';

import { validateProject } from '../../scripts/lib/data.mjs';
import { daysBetween, formatDay, parseDate, relativeTime } from '../../scripts/lib/format.mjs';
import { hero, pulse, subscribe, timeline } from '../../scripts/lib/sections.mjs';

/* A minimal valid project. Tests copy it and break one thing at a time. */
function validProject() {
  return {
    slug: 'sample-project',
    sample: true,
    name: 'Sample',
    tagline: 'A tagline',
    description: ['One paragraph.'],
    capabilities: ['One capability.'],
    category: 'Developer tools',
    status: 'active',
    tags: ['Rust'],
    accent: '#8fd4b2',
    website_url: null,
    documentation_url: null,
    created_on: '2026-01-10',
    published_on: '2026-02-01',
    as_of: '2026-12-28',
    creator: { name: 'Sample creator', bio: '' },
    repository: null,
    releases: [],
    timeline: [
      { kind: 'dev_log', date: '2026-11-02', title: 'A log', excerpt: 'Text.' },
      { kind: 'milestone', date: '2026-10-01', title: 'A milestone' },
    ],
    screenshots: [],
  };
}

test('a valid project passes validation and comes back with Date objects', () => {
  const project = validateProject(validProject());
  assert.equal(project.slug, 'sample-project');
  assert.ok(project.as_of instanceof Date);
  assert.equal(project.timeline.length, 2);
});

test('sample must be true: Phase 0 refuses to build unlabelled pages', () => {
  const raw = validProject();
  raw.sample = false;
  assert.throws(() => validateProject(raw, 'x.json'), /sample must be true/);
});

test('an unknown status is rejected', () => {
  const raw = validProject();
  raw.status = 'paused';
  assert.throws(() => validateProject(raw, 'x.json'), /status "paused" is not one of/);
});

test('an unknown timeline kind is rejected', () => {
  const raw = validProject();
  raw.timeline[0].kind = 'commit';
  assert.throws(() => validateProject(raw, 'x.json'), /timeline\[0\]\.kind "commit" is not one of/);
});

test('the timeline must be sorted newest first', () => {
  const raw = validProject();
  raw.timeline = [
    { kind: 'dev_log', date: '2026-10-01', title: 'Older' },
    { kind: 'dev_log', date: '2026-11-02', title: 'Newer' },
  ];
  assert.throws(() => validateProject(raw, 'x.json'), /timeline must be sorted newest first/);
});

test('a timeline entry dated after as_of is rejected', () => {
  const raw = validProject();
  raw.timeline[0].date = '2027-01-01';
  assert.throws(() => validateProject(raw, 'x.json'), /is after as_of/);
});

test('a date that is not a real calendar date is rejected', () => {
  const raw = validProject();
  raw.created_on = '2026-02-30';
  assert.throws(() => validateProject(raw, 'x.json'), /not a real calendar date/);
});

test('a malformed slug is rejected', () => {
  const raw = validProject();
  raw.slug = 'Sample Project';
  assert.throws(
    () => validateProject(raw, 'x.json'),
    /must be lowercase words separated by hyphens/,
  );
});

test('an accent that is not a six-digit hex colour is rejected', () => {
  const raw = validProject();
  raw.accent = 'mint';
  assert.throws(() => validateProject(raw, 'x.json'), /must be a #rrggbb colour/);
});

test('an http (not https) link is rejected', () => {
  const raw = validProject();
  raw.website_url = 'http://example.com';
  assert.throws(() => validateProject(raw, 'x.json'), /website_url must use https/);
});

test('repository language percentages must add up to about 100', () => {
  const raw = validProject();
  raw.repository = {
    ...repository(),
    languages: [
      { name: 'Rust', percent: 60 },
      { name: 'Go', percent: 20 },
    ],
  };
  assert.throws(() => validateProject(raw, 'x.json'), /percentages add up to 80\.0/);
});

test('a repository URL that does not match owner/name is rejected', () => {
  const raw = validProject();
  raw.repository = { ...repository(), url: 'https://github.com/other/repo' };
  assert.throws(() => validateProject(raw, 'x.json'), /repository\.url should be/);
});

test('a release without a URL is rejected', () => {
  const raw = validProject();
  raw.releases = [{ version: '1.0.0', published_on: '2026-10-01', notes: [] }];
  assert.throws(() => validateProject(raw, 'x.json'), /releases\[0\]\.url is required/);
});

/* A repository block that passes validation. */
function repository() {
  return {
    owner: 'someone',
    name: 'repo',
    url: 'https://github.com/someone/repo',
    primary_language: 'Rust',
    languages: [{ name: 'Rust', percent: 100 }],
    stars: 1,
    forks: 0,
    contributors: 1,
    archived: false,
    last_synced_on: '2026-12-28',
    last_activity_on: '2026-12-14',
  };
}

/* ------------------------------------------------------------ formatting */

test('parseDate accepts YYYY-MM-DD and rejects everything else', () => {
  assert.equal(formatDay(parseDate('2026-11-02')), '2 Nov 2026');
  assert.throws(() => parseDate('02/11/2026'), /expected YYYY-MM-DD/);
  assert.throws(() => parseDate('yesterday'), /expected YYYY-MM-DD/);
  assert.throws(() => parseDate(null), /expected YYYY-MM-DD/);
});

test('relativeTime uses plain English steps', () => {
  const asOf = parseDate('2026-12-28');
  assert.equal(relativeTime(parseDate('2026-12-28'), asOf), 'today');
  assert.equal(relativeTime(parseDate('2026-12-27'), asOf), 'yesterday');
  assert.equal(relativeTime(parseDate('2026-12-25'), asOf), '3 days ago');
  assert.equal(relativeTime(parseDate('2026-12-14'), asOf), '2 weeks ago');
  assert.equal(relativeTime(parseDate('2026-10-28'), asOf), '2 months ago');
  assert.equal(relativeTime(parseDate('2025-12-01'), asOf), '1 year ago');
});

test('relativeTime refuses a date after the reference date', () => {
  const asOf = parseDate('2026-12-28');
  assert.throws(() => relativeTime(parseDate('2026-12-29'), asOf), /is after the as_of date/);
});

test('daysBetween is timezone independent', () => {
  assert.equal(daysBetween(parseDate('2026-03-01'), parseDate('2026-03-31')), 30);
  assert.equal(daysBetween(parseDate('2026-12-31'), parseDate('2027-01-01')), 1);
});

/* --------------------------------------------------------------- sections */

test('data is HTML-escaped everywhere it is rendered', () => {
  const project = validateProject(validProject());
  project.name = '<script>alert(1)</script>';
  project.tagline = 'a & b "c"';
  const html = hero(project);
  assert.ok(!html.includes('<script>'));
  assert.ok(html.includes('&lt;script&gt;alert(1)&lt;/script&gt;'));
  assert.ok(html.includes('a &amp; b &quot;c&quot;'));
});

test('the activity summary separates activity from participation', () => {
  const raw = validProject();
  raw.repository = repository();
  const project = validateProject(raw);
  const html = pulse(project);
  assert.match(html, /Last activity/);
  assert.match(html, /2 weeks ago/);
  assert.match(html, /from the repository/);
  // The project has one development log.
  assert.match(html, /Development logs[\s\S]*?<p class="pulse__value">1<\/p>/);
});

test('a project with no repository is described as manually maintained', () => {
  const project = validateProject(validProject());
  assert.match(pulse(project), /Last updated/);
  assert.match(pulse(project), /by the creator/);
  const timelineHtml = timeline(project);
  assert.ok(timelineHtml.length > 0);
});

test('a project with no development logs says so instead of showing a zero', () => {
  const project = validateProject(validProject());
  project.timeline = [
    {
      kind: 'release',
      date: '2026-11-02',
      title: 'R',
      version: '1.0.0',
      url: 'https://github.com/a/b/releases/tag/v1.0.0',
    },
  ];
  const html = pulse(project);
  assert.match(html, /None yet/);
  assert.ok(!html.includes('<p class="pulse__value">0</p>'));
});

test('creator-written and GitHub-imported timeline entries get different classes', () => {
  const raw = validProject();
  raw.timeline.push({
    kind: 'release',
    date: '2026-09-01',
    title: 'A release',
    version: '1.0.0',
    url: 'https://github.com/a/b/releases/tag/v1.0.0',
  });
  const html = timeline(validateProject(raw));
  assert.match(html, /tl__entry--creator/);
  assert.match(html, /tl__entry--github/);
  assert.match(html, /by the creator/);
  assert.match(html, /from <a href="https:\/\/github.com"/);
});

/* -------------------------------------------------------------- subscribe */

test('the email form is enabled and posts to our own endpoint', () => {
  const project = validateProject(validProject());
  const html = subscribe(project);
  assert.match(html, /<form class="subscribe__form" method="post" action="\/api\/subscribe"/);
  assert.ok(!/<input[^>]*\sdisabled/.test(html), 'no input should be disabled');
  assert.ok(!/<button[^>]*\sdisabled/.test(html), 'no button should be disabled');
  assert.match(html, /<label[^>]*for="subscribe-email"[^>]*>Email address<\/label>/);
  assert.match(
    html,
    /<input[^>]*id="subscribe-email"[^>]*name="email"[^>]*type="email"[^>]*required/,
  );
  assert.match(html, /name="project" value="sample-project"/);
  assert.match(html, /name="website"/);
  // The copy never promises success before confirmation.
  assert.match(html, /only subscribed\s+after you confirm/);
});

/* -------------------------------------------------------- preview cards */

test('every project has a 1200x630 social preview card', async () => {
  const root = fileURLToPath(new URL('../../', import.meta.url));
  const dataDir = path.join(root, 'data', 'projects');
  const slugs = (await readdir(dataDir))
    .filter((name) => name.endsWith('.json'))
    .map((name) => name.replace(/\.json$/, ''));
  assert.ok(slugs.length >= 1, 'no project data files found');

  for (const slug of slugs) {
    const png = await readFile(path.join(root, 'assets', 'og', `${slug}.png`));
    assert.equal(png.subarray(1, 4).toString(), 'PNG', `${slug}: not a PNG`);
    assert.equal(png.readUInt32BE(16), 1200, `${slug}: width`);
    assert.equal(png.readUInt32BE(20), 630, `${slug}: height`);
  }
});

/* ------------------------------------------------------------ build output */

test('a normal build contains exactly the sample projects and no test fixture', async () => {
  const { execFileSync } = await import('node:child_process');
  const root = fileURLToPath(new URL('../../', import.meta.url));
  const build = (extraEnv = {}) => {
    execFileSync(process.execPath, [path.join(root, 'scripts', 'build.mjs')], {
      env: { ...process.env, SITE_URL: '', ...extraEnv },
      cwd: root,
      stdio: ['ignore', 'ignore', 'inherit'],
    });
    return JSON.parse(readFileSync(path.join(root, 'dist', 'projects-index.json'), 'utf8'));
  };

  const normal = build();
  assert.equal(normal.length, 5);
  assert.ok(!normal.includes('stress-test'));

  // The footer year is filled in from the build date, so it cannot go stale.
  const year = String(new Date().getUTCFullYear());
  for (const page of ['index.html', 'privacy/index.html', 'subscriptions/index.html']) {
    const html = readFileSync(path.join(root, 'dist', page), 'utf8');
    assert.match(html, new RegExp(`© ${year} Guild\\.`), `${page}: footer year`);
    assert.doesNotMatch(html, /\{\{year\}\}/, `${page}: unresolved token`);
  }

  const withFixture = build({ GUILD_EXTRA_PROJECT_DIR: 'tests/fixtures' });
  assert.equal(withFixture.length, 6);
  assert.ok(withFixture.includes('stress-test'));

  // A host needs 404.html to answer 404 for unknown addresses.
  const notFound = readFileSync(path.join(root, 'dist', '404.html'), 'utf8');
  assert.match(notFound, /<h1>There is no page at this address<\/h1>/);
  assert.match(notFound, /name="robots" content="noindex, nofollow"/);
  assert.doesNotMatch(notFound, /rel="canonical"/, 'a missing page has no canonical address');
  assert.doesNotMatch(notFound, /og:url/, 'a missing page has no social address');
  assert.doesNotMatch(notFound, /\{\{/, 'unresolved token in the 404 page');

  // Leave a normal build behind for the browser tests.
  build();
});
