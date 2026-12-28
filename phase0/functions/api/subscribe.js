/* Guild Phase 0 subscription endpoint.
 *
 * Route: POST /api/subscribe
 *
 * Runs as a Cloudflare Pages Function (this file's location, functions/api/
 * subscribe.js, maps to the route) and, with the same code, under the small
 * Node adapter in scripts/serve.mjs. It uses only standard web APIs so it does
 * not depend on either runtime.
 *
 * What it does: validates the address and the project, applies a cheap bot
 * check, then asks Buttondown to create the subscriber. Buttondown keeps new
 * subscribers "unactivated" and emails them a confirmation link, so nobody is
 * subscribed until they click it. That is the double opt-in.
 *
 * What it must never do: log an email address or the API key, or report success
 * when Buttondown has not accepted the address.
 *
 * Environment variables (set in the hosting dashboard, never in the repo):
 *   BUTTONDOWN_API_KEY     Required. An API key from Buttondown (API → Keys).
 *   SITE_URL               Optional. Public base URL, e.g. https://preview.example.
 *                          Used for links in status pages. Posts are accepted from
 *                          this address and from the address actually served.
 *   BUTTONDOWN_TAGS        Optional. "0" stops sending the per-project tag.
 *                          Default sends tag "project-<slug>". Buttondown may
 *                          refuse to create tags on some plans; the endpoint
 *                          then retries without the tag and keeps the project
 *                          in metadata.
 *   BUTTONDOWN_FORWARD_IP  Optional. "1" forwards the visitor's IP address to
 *                          Buttondown, which they recommend for abuse checks.
 *                          Default off, to avoid passing visitor IPs on.
 *   BUTTONDOWN_COLLISION   Optional. "add" lets an address that already exists
 *                          gain a new project tag instead of being rejected.
 *                          Read docs/phase-0/email-setup.md before turning it on.
 */

const BUTTONDOWN_API = 'https://api.buttondown.com/v1/subscribers';
const MAX_BODY_BYTES = 4096;
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const SLUG_PATTERN = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
/** A person needs at least this long to type or pick an address and submit. */
const MIN_SECONDS_TO_SUBMIT = 2;
const MAX_CLOCK_SKEW_SECONDS = 60;
const IPV4_PATTERN = /^(\d{1,3}\.){3}\d{1,3}$/;
const IPV6_PATTERN = /^([0-9a-f]{0,4}:){2,7}[0-9a-f:]{1,4}$/i;

const MESSAGES = {
  pending_confirmation: {
    title: 'Check your inbox',
    text: 'We sent a confirmation link to <strong>{{email}}</strong>. You are not subscribed until you click it. If the email does not arrive within a few minutes, look in your spam folder.',
  },
  already_subscribed: {
    title: 'Already on the list',
    text: '<strong>{{email}}</strong> is already subscribed to Guild updates. If you subscribed just now and have not clicked the confirmation link yet, that email is the one to look for.',
  },
  invalid_email: {
    title: 'That address does not look right',
    text: 'Check the email address and try again.',
  },
  invalid_project: {
    title: 'Something went wrong',
    text: 'The page did not say which project you wanted to follow. Go back to the project page and try again.',
  },
  too_quick: {
    title: 'That was quick',
    text: 'Please submit the form again.',
  },
  not_configured: {
    title: 'Email following is not connected yet',
    text: 'Guild is still being set up and cannot take email addresses right now. Nothing was sent. Please try again later.',
  },
  rate_limited: {
    title: 'Too many sign-ups right now',
    text: 'Please try again in a little while.',
  },
  not_accepting: {
    title: 'Email following is paused',
    text: 'Guild cannot take new subscribers right now. Please try again later.',
  },
  provider_error: {
    title: 'We could not sign you up',
    text: 'Something went wrong on our side. Nothing was saved. Please try again in a little while.',
  },
};

/** All handlers except POST. */
export async function onRequest() {
  return new Response('Method not allowed. Use POST.\n', {
    status: 405,
    headers: { Allow: 'POST', 'Content-Type': 'text/plain; charset=utf-8' },
  });
}

export async function onRequestPost(context) {
  return handleSubscribe(context);
}

/** Route by method the way Pages Functions does. Used by the Node adapters. */
export async function handleRoute(context) {
  return context.request.method === 'POST' ? handleSubscribe(context) : onRequest(context);
}

/**
 * @param {{request: Request, env?: object, fetchImpl?: Function, now?: Function, log?: object}} options
 *   fetchImpl, now and log exist so tests can replace them.
 */
export async function handleSubscribe({
  request,
  env = {},
  fetchImpl = fetch,
  now = Date.now,
  log = console,
}) {
  const wantsJson =
    (request.headers.get('accept') ?? '').includes('application/json') ||
    (request.headers.get('content-type') ?? '').includes('application/json');

  // Every answer is built with the same clock, so tests can fix the date.
  const reply = (status, code, view = {}, links = {}) =>
    respond(wantsJson, status, code, view, links, now);
  const fail = (status, code) => reply(status, code);

  let input;
  try {
    input = await readInput(request);
  } catch (error) {
    return fail(error.statusCode ?? 400, error.code ?? 'invalid_request');
  }

  const origin = originOf(request, env);
  const slug = input.project ?? '';
  const name = input.project_name ?? '';
  const links = {
    back:
      SLUG_PATTERN.test(slug) && slug.length <= 60
        ? `${origin}/projects/${slug}/#subscribe`
        : `${origin}/`,
  };
  const view = { email: input.email ?? '', projectName: name };

  const originError = checkOrigin(request, env);
  if (originError) return fail(403, 'origin_not_allowed', view);

  // Same checks as the form, done again on the server because the form can be
  // bypassed.
  if (!isEmail(input.email)) return reply(400, 'invalid_email', view, links);
  if (!SLUG_PATTERN.test(slug) || slug.length > 60) {
    return reply(400, 'invalid_project', view, links);
  }

  // Bot checks. A filled honeypot gets a success-shaped answer so the bot
  // learns nothing, but nothing is sent on.
  if (input.website) return reply(200, 'pending_confirmation', view, links);

  // Visitor clocks are often a little ahead of or behind the server's, so a
  // small negative age still counts as "too quick". A timestamp far in the
  // future cannot be judged at all, so it is ignored.
  const ageSeconds = (now() - Number(input.ts)) / 1000;
  if (
    input.ts &&
    Number.isFinite(ageSeconds) &&
    ageSeconds > -MAX_CLOCK_SKEW_SECONDS &&
    ageSeconds < MIN_SECONDS_TO_SUBMIT
  ) {
    return reply(400, 'too_quick', view, links);
  }

  if (!env.BUTTONDOWN_API_KEY) {
    log.warn?.('subscribe: BUTTONDOWN_API_KEY is not set');
    return reply(503, 'not_configured', view, links);
  }

  const pageUrl = safeHttpUrl(input.page_url, origin) ?? links.back;
  const page = new URL(pageUrl);
  const body = {
    email_address: input.email,
    metadata: { guild_project: slug, guild_page: `${origin}/projects/${slug}/` },
    referrer_url: sameOriginReferrer(request, origin) ?? `${origin}/projects/${slug}/`,
  };
  for (const key of ['utm_source', 'utm_medium', 'utm_campaign']) {
    const value = page.searchParams.get(key);
    if (value) body[key] = value.slice(0, 200);
  }
  if (env.BUTTONDOWN_TAGS !== '0') body.tags = [`project-${slug}`];
  if (env.BUTTONDOWN_FORWARD_IP === '1') {
    const ip = visitorIp(request);
    if (ip) body.ip_address = ip;
  }

  const headers = {
    Authorization: `Token ${env.BUTTONDOWN_API_KEY}`,
    'Content-Type': 'application/json',
  };
  if (env.BUTTONDOWN_COLLISION === 'add') headers['X-Buttondown-Collision-Behavior'] = 'add';

  let upstream;
  try {
    upstream = await fetchImpl(BUTTONDOWN_API, {
      method: 'POST',
      headers,
      body: JSON.stringify(body),
    });
  } catch {
    log.error?.('subscribe: could not reach Buttondown');
    return reply(502, 'provider_error', view, links);
  }

  // Buttondown may refuse to create a tag on some plans. Keep the project in
  // metadata and carry on without the tag.
  if (upstream.status === 403 && env.BUTTONDOWN_TAGS !== '0' && body.tags) {
    const text = await upstream.text();
    if (text.includes('feature_disabled')) {
      log.warn?.(
        'subscribe: Buttondown refused the tag (feature_disabled); continuing without tags',
      );
      delete body.tags;
      try {
        upstream = await fetchImpl(BUTTONDOWN_API, {
          method: 'POST',
          headers,
          body: JSON.stringify(body),
        });
      } catch {
        log.error?.('subscribe: could not reach Buttondown');
        return reply(502, 'provider_error', view, links);
      }
    } else {
      return mapUpstream(upstream, { reply, view, links, log });
    }
  }

  return mapUpstream(upstream, { reply, view, links, log });
}

/** Turn Buttondown's answer into one of our states. */
async function mapUpstream(upstream, { reply, view, links, log }) {
  const status = upstream.status;
  if (status === 201) {
    return reply(200, 'pending_confirmation', view, links);
  }

  let text = '';
  try {
    text = await upstream.text();
  } catch {
    text = '';
  }
  const code = /"code"\s*:\s*"([a-z_]+)"/.exec(text)?.[1] ?? '';

  if ((status === 400 || status === 409) && /already_exists/.test(code)) {
    return reply(200, 'already_subscribed', view, links);
  }
  if (status === 400 && code === 'newsletter_not_accepting_subscribers') {
    return reply(503, 'not_accepting', view, links);
  }
  // Sign-ups are limited to 100 a day on Buttondown's side. Their
  // documentation says exceeding it comes back as a 400 whose body points to
  // the bulk import endpoint, not as a 429.
  if (status === 429 || code === 'rate_limited' || /\/v1\/imports/.test(text)) {
    log.warn?.('subscribe: Buttondown rate limit hit');
    return reply(503, 'rate_limited', view, links);
  }
  // Only Buttondown's own "bad address" answers are reported as an address
  // problem: a 400 with the code email_invalid or email_empty, or a 422 whose
  // validation error points at the email_address field. Their other 400 and
  // 422 codes are not about how the address is written, for example
  // ip_address_spammy (their sign-up firewall refused it), email_blocked,
  // subscriber_suppressed, or tag_invalid and metadata_invalid (our request
  // was wrong). Those are reported as a failure on our side, with the code in
  // the log, never as "check your address".
  const addressCodes = ['email_invalid', 'email_empty'];
  const addressFlagged = /"loc"\s*:\s*\[[^\]]*"email_address"/.test(text);
  const addressIsWrong =
    (status === 400 && addressCodes.includes(code)) ||
    (status === 422 && (addressFlagged || addressCodes.includes(code)));
  if (addressIsWrong) return reply(400, 'invalid_email', view, links);
  if (status === 401 || status === 403) {
    log.error?.(
      `subscribe: Buttondown rejected the request (HTTP ${status}, code ${code || 'none'}). Check BUTTONDOWN_API_KEY.`,
    );
  } else {
    log.error?.(`subscribe: Buttondown returned HTTP ${status}, code ${code || 'none'}`);
  }
  return reply(502, 'provider_error', view, links);
}

/* ------------------------------------------------------------ request body */

async function readInput(request) {
  const length = Number(request.headers.get('content-length') ?? 0);
  if (length > MAX_BODY_BYTES) {
    const error = new Error('body too large');
    error.statusCode = 413;
    error.code = 'invalid_request';
    throw error;
  }
  const text = await request.text();
  if (text.length > MAX_BODY_BYTES) {
    const error = new Error('body too large');
    error.statusCode = 413;
    error.code = 'invalid_request';
    throw error;
  }
  const type = request.headers.get('content-type') ?? '';
  const fields = ['email', 'project', 'project_name', 'ts', 'page_url', 'website'];
  if (type.includes('application/json')) {
    let parsed;
    try {
      parsed = JSON.parse(text);
    } catch {
      throw new Error('bad json');
    }
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) throw new Error('bad json');
    return Object.fromEntries(fields.map((field) => [field, pick(parsed[field])]));
  }
  const params = new URLSearchParams(text);
  return Object.fromEntries(fields.map((field) => [field, pick(params.get(field))]));
}

function pick(value) {
  return typeof value === 'string' ? value.slice(0, 2000) : '';
}

function isEmail(value) {
  return typeof value === 'string' && value.length <= 254 && EMAIL_PATTERN.test(value.trim());
}

/* ------------------------------------------------------------------ origin */

function originOf(request, env) {
  if (env.SITE_URL) {
    try {
      return new URL(env.SITE_URL).origin;
    } catch {
      // fall through to the request's own origin
    }
  }
  return new URL(request.url).origin;
}

/**
 * A browser sends an Origin header when it posts a form. Refuse posts that
 * come from another web site. Two origins are allowed: the address the
 * visitor is actually using (from the request) and SITE_URL. Allowing both
 * means a SITE_URL that differs from the served address, for example a
 * domain that is planned but not yet pointing here, cannot lock everybody
 * out.
 */
function checkOrigin(request, env) {
  const header = request.headers.get('origin');
  if (!header) return false;
  let sent;
  try {
    sent = new URL(header).origin;
  } catch {
    return true;
  }
  const allowed = new Set([new URL(request.url).origin]);
  if (env.SITE_URL) {
    try {
      allowed.add(new URL(env.SITE_URL).origin);
    } catch {
      // an unusable SITE_URL adds nothing; the request's own origin still applies
    }
  }
  return !allowed.has(sent);
}

function safeHttpUrl(value, origin) {
  if (!value) return null;
  try {
    const url = new URL(value);
    return url.origin === origin && (url.protocol === 'https:' || url.protocol === 'http:')
      ? url.href
      : null;
  } catch {
    return null;
  }
}

function sameOriginReferrer(request, origin) {
  return safeHttpUrl(request.headers.get('referer'), origin);
}

function visitorIp(request) {
  const candidates = [
    request.headers.get('cf-connecting-ip'),
    (request.headers.get('x-forwarded-for') ?? '').split(',')[0].trim(),
  ];
  for (const value of candidates) {
    if (value && (IPV4_PATTERN.test(value) || IPV6_PATTERN.test(value))) return value;
  }
  return null;
}

/* --------------------------------------------------------------- responses */

function escapeHtml(value) {
  return String(value ?? '').replace(/[&<>"']/g, (ch) => {
    return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch];
  });
}

function respond(wantsJson, status, code, view = {}, links = {}, now = Date.now) {
  const email = escapeHtml(view.email);
  const projectName = escapeHtml(view.projectName);
  if (wantsJson) {
    return new Response(
      JSON.stringify({
        status: code,
        email: view.email || undefined,
        title: MESSAGES[code]?.title ?? 'Something went wrong',
        message: textFor(code, view.email).replace(/<\/?strong>/g, ''),
      }),
      {
        status,
        headers: { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' },
      },
    );
  }
  const title = MESSAGES[code]?.title ?? 'Something went wrong';
  const year = new Date(now()).getUTCFullYear();
  return new Response(
    statusPage({ title, code, email, projectName, year, back: links.back ?? '/' }),
    {
      status,
      headers: { 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'no-store' },
    },
  );
}

function textFor(code, email) {
  return (MESSAGES[code]?.text ?? MESSAGES.provider_error.text).replace('{{email}}', email);
}

function statusPage({ title, code, email, projectName, year, back }) {
  const isError = !['pending_confirmation', 'already_subscribed'].includes(code);
  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="robots" content="noindex, nofollow">
<title>${escapeHtml(title)} — Guild</title>
<link rel="stylesheet" href="/assets/site.css">
</head>
<body>
<a class="skip-link" href="#main">Skip to content</a>
<header class="masthead">
  <div class="container masthead__inner">
    <a class="brand" href="/">
      <svg class="brand__mark" viewBox="0 0 24 24" fill="none" aria-hidden="true">
        <path d="M3.5 21V11.5C3.5 7.36 6.6 4 10.5 4h3c3.9 0 7 3.36 7 7.5V21" stroke="currentColor" stroke-width="1.7" stroke-linecap="square"/>
        <path d="M7.5 21v-8M16.5 21v-8M7.5 13h9" stroke="currentColor" stroke-width="1.7"/>
        <path d="M3.5 21h17" stroke="currentColor" stroke-width="1.7" stroke-linecap="square"/>
      </svg>
      <span class="brand__name">Guild</span>
    </a>
    <nav class="masthead__nav" aria-label="Site"><a class="btn btn--ghost btn--small" href="/">All projects</a></nav>
  </div>
</header>
<main id="main">
  <article class="container doc">
    <header class="doc__head">
      <p class="doc__kicker">Email subscription</p>
      <h1>${escapeHtml(title)}</h1>
    </header>
    <div class="doc__body">
      <div class="form-status ${isError ? 'form-status--error' : 'form-status--ok'}" role="${isError ? 'alert' : 'status'}">
        <p>${textFor(code, email)}</p>
      </div>
      <p><a class="btn btn--ghost" href="${escapeHtml(back)}">Back to ${projectName ? `${projectName} on Guild` : 'Guild'}</a></p>
    </div>
  </article>
</main>
<footer class="site-footer">
  <div class="container site-footer__inner">
    <p>© ${escapeHtml(year)} Guild. Phase 0 validation build.</p>
    <nav aria-label="Footer"><a href="/subscriptions/">Email subscriptions</a><a href="/privacy/">Privacy</a></nav>
  </div>
</footer>
</body>
</html>`;
}
