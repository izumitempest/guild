/* One render function per section of the project page. Each takes the
   validated project and returns an HTML string. Nothing here knows about
   files or the filesystem. */

import { TIMELINE_KINDS, STATUSES } from './data.mjs';
import {
  formatCount,
  formatDay,
  formatDayAndMonth,
  formatMonth,
  formatYear,
  isoDate,
  relativeTime,
} from './format.mjs';
import { arrow, esc, externalLink, githubMark } from './html.mjs';

function tagList(tags) {
  return `<ul class="tag-list">${tags.map((tag) => `<li><span class="tag">${esc(tag)}</span></li>`).join('')}</ul>`;
}

function externalButton(href, label, { withGithubMark = false } = {}) {
  if (!href) return '';
  return `<a class="btn btn--ghost" href="${esc(href)}" rel="noopener" target="_blank">${withGithubMark ? githubMark() : ''}${esc(label)}${arrow()}<span class="visually-hidden"> (opens in a new tab)</span></a>`;
}

/* ------------------------------------------------------------------ hero */

export function hero(project) {
  const links = [
    project.repository &&
      externalButton(project.repository.url, 'Repository', { withGithubMark: true }),
    externalButton(project.website_url, 'Website'),
    externalButton(project.documentation_url, 'Documentation'),
  ]
    .filter(Boolean)
    .join('');

  return `
    <header class="container hero">
      <div class="hero__grid">
        <span class="hero__logo" aria-hidden="true">${esc(project.name.slice(0, 1))}</span>
        <div>
          <p class="hero__kicker">
            <a href="/">${esc(project.category)}</a>
            <span class="sep">/</span>
            <span class="status status--${esc(project.status)}">${esc(STATUSES[project.status])}</span>
            <span class="sep">/</span>
            <span>on Guild since ${esc(formatDay(project.published_on))}</span>
          </p>
          <h1 class="hero__name">${esc(project.name)}</h1>
          <p class="hero__tagline">${esc(project.tagline)}</p>
          <div class="hero__meta">${tagList(project.tags)}</div>
          <div class="hero__actions">
            <a class="btn btn--primary" href="#subscribe">Follow by email</a>
            ${links}
          </div>
        </div>
      </div>
    </header>`;
}

/* ------------------------------------------------- activity summary strip */

/** The most recent creator-written entry, used for "last updated" on
    manually maintained projects. */
function lastCreatorEntry(project) {
  return project.timeline.find((entry) => TIMELINE_KINDS[entry.kind].origin === 'creator') ?? null;
}

export function pulse(project) {
  const latestRelease = project.releases[0] ?? null;
  const releaseValue = latestRelease
    ? `<p class="pulse__value">v${esc(latestRelease.version)}</p>
       <p class="pulse__note">${esc(formatDay(latestRelease.published_on))}</p>`
    : `<p class="pulse__value pulse__value--quiet">No releases yet</p>`;

  let activityValue;
  let activityLabel = 'Last activity';
  if (project.repository) {
    const date = project.repository.last_activity_on;
    activityValue = `<p class="pulse__value">${esc(relativeTime(date, project.as_of))}</p>
      <p class="pulse__note">${esc(formatDay(date))} · from the repository</p>`;
  } else {
    const entry = lastCreatorEntry(project);
    activityLabel = 'Last updated';
    activityValue = entry
      ? `<p class="pulse__value">${esc(relativeTime(entry.date, project.as_of))}</p>
         <p class="pulse__note">${esc(formatDay(entry.date))} · by the creator</p>`
      : `<p class="pulse__value pulse__value--quiet">No updates yet</p>`;
  }

  const logCount = project.timeline.filter((entry) => entry.kind === 'dev_log').length;
  const logsValue = logCount
    ? `<p class="pulse__value">${logCount}</p>
       <p class="pulse__note">written by the creator</p>`
    : `<p class="pulse__value pulse__value--quiet">None yet</p>
       <p class="pulse__note">the creator has not published one</p>`;

  return `
    <section class="pulse" aria-label="Activity summary">
      <div class="container pulse__grid">
        <div class="pulse__cell">
          <p class="pulse__label">Latest release</p>
          ${releaseValue}
        </div>
        <div class="pulse__cell">
          <p class="pulse__label">${esc(activityLabel)}</p>
          ${activityValue}
        </div>
        <div class="pulse__cell">
          <p class="pulse__label">Development logs</p>
          ${logsValue}
        </div>
      </div>
    </section>`;
}

/* --------------------------------------------------------------- overview */

export function overview(project) {
  const paragraphs = project.description.map((text) => `<p>${esc(text)}</p>`).join('');
  const capabilities = project.capabilities.length
    ? `<h3>What it does</h3>
       <ul class="capabilities">${project.capabilities.map((item) => `<li>${esc(item)}</li>`).join('')}</ul>`
    : '';
  const shots = project.screenshots.length
    ? `<div class="showcase">${project.screenshots
        .map(
          (shot) => `
        <figure class="shot">
          <div class="shot__frame"><span>Screenshot placeholder</span></div>
          <figcaption class="shot__caption">${esc(shot.caption)}</figcaption>
        </figure>`,
        )
        .join('')}</div>`
    : '';

  return `
    <section class="section section--overview" aria-labelledby="overview-title">
      <div class="section__head">
        <h2 class="section__title" id="overview-title">Overview</h2>
        <span class="section__aside">written by the creator</span>
      </div>
      <div class="prose">${paragraphs}${capabilities}</div>
      ${shots}
    </section>`;
}

/* --------------------------------------------------------------- timeline */

function groupByMonth(entries) {
  const groups = [];
  for (const entry of entries) {
    const key = `${entry.date.getUTCFullYear()}-${entry.date.getUTCMonth()}`;
    const last = groups.at(-1);
    if (last && last.key === key) last.entries.push(entry);
    else groups.push({ key, date: entry.date, entries: [entry] });
  }
  return groups;
}

function monthLabel(date, previousYear) {
  const year = date.getUTCFullYear();
  return year === previousYear ? formatMonth(date) : `${formatMonth(date)} ${formatYear(date)}`;
}

function entryBody(entry) {
  const kind = TIMELINE_KINDS[entry.kind];
  const origin =
    kind.origin === 'creator'
      ? '<span class="tl__origin">by the creator</span>'
      : `<span class="tl__origin">from ${externalLink('https://github.com', 'GitHub')}</span>`;

  let title = esc(entry.title);
  let text = entry.excerpt ? `<p class="tl__text">${esc(entry.excerpt)}</p>` : '';
  let extra = '';

  if (entry.kind === 'release') {
    title = `<span class="tl__version">v${esc(entry.version)}</span> ${title}`;
    extra = `<a class="tl__link" href="${esc(entry.url)}" rel="noopener" target="_blank">Release notes on GitHub${arrow()}<span class="visually-hidden"> (opens in a new tab)</span></a>`;
  }
  if (entry.kind === 'changelog' && entry.url) {
    extra = `<a class="tl__link" href="${esc(entry.url)}" rel="noopener" target="_blank">Changelog on GitHub${arrow()}<span class="visually-hidden"> (opens in a new tab)</span></a>`;
  }
  if (entry.kind === 'dev_log' && entry.url) {
    extra = `<a class="tl__link" href="${esc(entry.url)}">Read the log${arrow()}</a>`;
  }
  if (entry.kind === 'activity') {
    text = `<ul class="tl__counts">
        <li><b>${formatCount(entry.commits)}</b> commits</li>
        <li><b>${formatCount(entry.contributors)}</b> contributors</li>
        <li>over ${entry.days} days</li>
      </ul>`;
  }

  return `
      <div class="tl__body">
        <p class="tl__kind">${esc(kind.label)}${origin}</p>
        <h3 class="tl__title">${title}</h3>
        ${text}
        ${extra}
      </div>`;
}

export function timeline(project) {
  if (project.timeline.length === 0) {
    return '';
  }

  // Describe only what this timeline actually contains.
  const hasCreator = project.timeline.some(
    (entry) => TIMELINE_KINDS[entry.kind].origin === 'creator',
  );
  const hasGithub = project.timeline.some(
    (entry) => TIMELINE_KINDS[entry.kind].origin === 'github',
  );
  const asideLabel = [hasCreator && 'creator updates', hasGithub && 'repository activity']
    .filter(Boolean)
    .join(' and ');

  let previousYear = null;
  const groups = groupByMonth(project.timeline)
    .map((group) => {
      const label = monthLabel(group.date, previousYear);
      previousYear = group.date.getUTCFullYear();
      const entries = group.entries
        .map(
          (entry) => `
        <li class="tl__entry tl__entry--${TIMELINE_KINDS[entry.kind].origin === 'creator' ? 'creator' : 'github'}${entry.kind === 'activity' ? ' tl__entry--activity' : ''}">
          <span class="tl__date"><time datetime="${isoDate(entry.date)}">${esc(formatDayAndMonth(entry.date))}</time></span>
          <span class="tl__marker" aria-hidden="true"></span>
          ${entryBody(entry)}
        </li>`,
        )
        .join('');
      return `
      <div class="tl__group">
        <h3 class="tl__month">${esc(label)}</h3>
        <ol class="tl__list">${entries}</ol>
      </div>`;
    })
    .join('');

  return `
    <section class="section section--timeline" aria-labelledby="timeline-title">
      <div class="section__head">
        <h2 class="section__title" id="timeline-title">Timeline</h2>
        <span class="section__aside">${esc(asideLabel)}</span>
      </div>
      ${groups}
    </section>`;
}

/* ------------------------------------------------------------ repository */

const LANG_COLOURS = [
  'var(--accent)',
  'var(--info)',
  'var(--brass)',
  'var(--text-faint)',
  'var(--status-completed)',
];

function repositoryPanel(project) {
  const repo = project.repository;
  if (!repo) {
    const entry = lastCreatorEntry(project);
    return `
      <section class="panel section--repository" aria-labelledby="maintenance-title">
        <div class="panel__head">
          <h2 class="panel__title" id="maintenance-title">Maintenance</h2>
        </div>
        <p class="notice">
          <strong>Manually maintained.</strong> No repository is connected, so the creator updates
          this page by hand.
        </p>
        ${entry ? `<p class="notice">Last updated ${esc(formatDay(entry.date))}.</p>` : ''}
      </section>`;
  }

  const bar = repo.languages
    .map((lang, index) => {
      const colour = LANG_COLOURS[index % LANG_COLOURS.length];
      return `<span style="width: ${lang.percent}%; background: ${colour}" title="${esc(lang.name)} ${lang.percent}%"></span>`;
    })
    .join('');
  const legend = repo.languages
    .map(
      (lang, index) =>
        `<span><i style="background: ${LANG_COLOURS[index % LANG_COLOURS.length]}"></i>${esc(lang.name)} ${lang.percent}%</span>`,
    )
    .join('');

  const latest = project.releases[0];
  const row = (term, definition) =>
    `<li class="rows__row"><span class="rows__term">${term}</span><div class="rows__def">${definition}</div></li>`;

  return `
      <section class="panel section--repository" aria-labelledby="repository-title">
        <div class="panel__head">
          <h2 class="panel__title" id="repository-title">Repository</h2>
          <span class="mono faint">synced ${esc(relativeTime(repo.last_synced_on, project.as_of))}</span>
        </div>
        <ul class="rows">
          ${row('name', externalLink(repo.url, `${esc(repo.owner)}/${esc(repo.name)}`))}
          ${row('status', repo.archived ? 'Archived on GitHub' : 'Public')}
          ${row(
            'language',
            `<div class="lang">
              <div class="lang__bar" role="img" aria-label="Language distribution: ${esc(repo.languages.map((l) => `${l.name} ${l.percent}%`).join(', '))}">${bar}</div>
              <div class="lang__legend">${legend}</div>
            </div>`,
          )}
          ${row('stars', formatCount(repo.stars))}
          ${row('forks', formatCount(repo.forks))}
          ${row('contributors', formatCount(repo.contributors))}
          ${
            latest
              ? row(
                  'latest release',
                  `v${esc(latest.version)} <small>${esc(formatDay(latest.published_on))}</small>`,
                )
              : ''
          }
          ${row(
            'last activity',
            `${esc(relativeTime(repo.last_activity_on, project.as_of))} <small>${esc(formatDay(repo.last_activity_on))}</small>`,
          )}
        </ul>
      </section>`;
}

export function repository(project) {
  return repositoryPanel(project);
}

/* --------------------------------------------------------- latest release */

export function release(project) {
  const latest = project.releases[0];
  if (!latest) return '';

  const notes = latest.notes.length
    ? `<ul class="release__list">${latest.notes.map((note) => `<li>${esc(note)}</li>`).join('')}</ul>`
    : '';

  return `
      <section class="panel section--release" aria-labelledby="release-title">
        <div class="panel__head">
          <h2 class="panel__title" id="release-title">Latest release</h2>
          <span class="mono faint">${esc(formatDay(latest.published_on))}</span>
        </div>
        <p class="mono" style="font-size: var(--step-2)">v${esc(latest.version)}${latest.name ? ` <span class="dim">${esc(latest.name)}</span>` : ''}</p>
        ${notes}
        <a class="release__link" href="${esc(latest.url)}" rel="noopener" target="_blank">Release notes on GitHub${arrow()}<span class="visually-hidden"> (opens in a new tab)</span></a>
      </section>`;
}

/* --------------------------------------------------------------- creator */

const PERSON_ICON = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><circle cx="12" cy="8.5" r="3.5"/><path d="M4.5 20c1.2-3.6 4-5.5 7.5-5.5s6.3 1.9 7.5 5.5"/></svg>`;

export function creator(project) {
  return `
      <section class="panel section--creator" aria-labelledby="creator-title">
        <div class="panel__head">
          <h2 class="panel__title" id="creator-title">Creator</h2>
        </div>
        <div class="creator__card">
          <span class="creator__avatar" aria-hidden="true">${PERSON_ICON}</span>
          <div>
            <p class="creator__name">${esc(project.creator.name)}</p>
            <p class="creator__role">project owner</p>
            ${project.creator.bio ? `<p class="creator__bio">${esc(project.creator.bio)}</p>` : ''}
          </div>
        </div>
      </section>`;
}

/* --------------------------------------------------------------- subscribe */

/** The email form. It always posts to our own endpoint; the endpoint knows
    whether Buttondown is configured and answers honestly if it is not. */
export function subscribe(project) {
  return `
    <section class="container subscribe" id="subscribe" aria-labelledby="subscribe-title">
      <h2 class="subscribe__title" id="subscribe-title">
        Follow ${esc(project.name.length > 24 ? 'this project' : project.name)} by email
      </h2>
      <p class="subscribe__note">
        Get an email when ${esc(project.name)} publishes a development log or ships a release.
        No account needed. We send you a confirmation email first, and you are only subscribed
        after you confirm. Unsubscribe in one click from any email.
      </p>
      <div class="form-status" data-subscribe-status role="status" tabindex="-1" hidden></div>
      <form class="subscribe__form" method="post" action="/api/subscribe" data-state="idle">
        <div class="subscribe__fields">
          <div class="field">
            <label class="field__label" for="subscribe-email">Email address</label>
            <input
              class="field__input"
              id="subscribe-email"
              name="email"
              type="email"
              autocomplete="email"
              inputmode="email"
              required
              maxlength="254"
              placeholder="you@example.com"
              aria-describedby="subscribe-hint"
            />
          </div>
          <button class="btn btn--primary" type="submit">Follow by email</button>
        </div>
        <input type="hidden" name="project" value="${esc(project.slug)}" />
        <input type="hidden" name="project_name" value="${esc(project.name)}" />
        <input type="hidden" name="ts" value="" />
        <input type="hidden" name="page_url" value="" />
        <div class="honeypot" aria-hidden="true">
          <label for="subscribe-website">Leave this field empty</label>
          <input id="subscribe-website" name="website" type="text" tabindex="-1" autocomplete="off" />
        </div>
        <p class="subscribe__hint" id="subscribe-hint">
          Email is sent through Buttondown, our email provider. Read the
          <a href="/subscriptions/">email subscription notice</a> and the
          <a href="/privacy/">privacy notice</a>.
        </p>
      </form>
    </section>`;
}

/* -------------------------------------------------------------- discussion */

export function discussion(project) {
  return `
    <section class="container discussion" aria-labelledby="discussion-title">
      <div class="section__head">
        <h2 class="section__title" id="discussion-title">Discussion</h2>
      </div>
      <p class="discussion__empty">There are no comments on ${esc(project.name)} yet.</p>
    </section>`;
}

/* ----------------------------------------------------------- project index */

/** The list on the home page. Every entry is marked as a sample. */
export function projectIndex(projects) {
  const items = projects
    .map(
      (project) => `
      <li class="project-index__item">
        <div>
          <p class="project-index__name"><a href="/projects/${esc(project.slug)}/">${esc(project.name)}</a></p>
          <p class="project-index__blurb">${esc(project.tagline)}</p>
          <p class="project-index__meta">
            <span>${esc(project.category)}</span>
            <span class="sep">/</span>
            <span class="status status--${esc(project.status)}">${esc(STATUSES[project.status])}</span>
          </p>
        </div>
        <span class="project-index__state">sample page</span>
      </li>`,
    )
    .join('');

  return `
      <section class="container" aria-labelledby="projects-title">
        <div class="section__head">
          <h2 class="section__title" id="projects-title">Sample projects</h2>
          <span class="section__aside">${projects.length} ${projects.length === 1 ? 'page' : 'pages'} for design testing</span>
        </div>
        <ol class="project-index">${items}</ol>
      </section>`;
}

/** Sections in template order. */
export function renderSections(project) {
  return {
    hero: hero(project),
    pulse: pulse(project),
    overview: overview(project),
    timeline: timeline(project),
    repository: repository(project),
    release: release(project),
    creator: creator(project),
    subscribe: subscribe(project),
    discussion: discussion(project),
  };
}

/** Canonical and social links for the page head. Returns an empty string
    until a real site address is configured, so the build never publishes a
    made-up domain. */
export function headLinks({ siteUrl, path, title, description, image = null }) {
  if (!siteUrl) return '';
  const url = new URL(path, `${siteUrl}/`).href;
  return [
    `<link rel="canonical" href="${esc(url)}" />`,
    `<meta property="og:url" content="${esc(url)}" />`,
    `<meta property="og:title" content="${esc(title)}" />`,
    `<meta property="og:description" content="${esc(description)}" />`,
    image
      ? `<meta property="og:image" content="${esc(new URL(image, `${siteUrl}/`).href)}" />`
      : '',
    image ? '<meta property="og:image:width" content="1200" />' : '',
    image ? '<meta property="og:image:height" content="630" />' : '',
    image ? '<meta name="twitter:card" content="summary_large_image" />' : '',
  ]
    .filter(Boolean)
    .join('\n    ');
}
