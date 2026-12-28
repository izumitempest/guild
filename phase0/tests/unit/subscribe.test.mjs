import assert from 'node:assert/strict';
import test from 'node:test';

import { handleRoute, handleSubscribe, onRequest } from '../../functions/api/subscribe.js';

const KEY = 'unit-test-key-must-stay-secret';
const ORIGIN = 'https://preview.example';

/** A fake Buttondown with a scripted answer. Records what it was sent. */
function fakeButtondown(answer) {
  const calls = [];
  const fetchImpl = async (url, init) => {
    calls.push({ url, init });
    return typeof answer === 'function'
      ? answer(callCount(calls), init)
      : new Response(JSON.stringify(answer.body ?? {}), {
          status: answer.status,
          headers: { 'Content-Type': 'application/json' },
        });
  };
  return { fetchImpl, calls };
}

function callCount(calls) {
  return calls.length;
}

function post(fields, { json = true, headers = {}, env = { BUTTONDOWN_API_KEY: KEY } } = {}) {
  const request = new Request(`${ORIGIN}/api/subscribe`, {
    method: 'POST',
    headers: {
      Origin: ORIGIN,
      ...(json
        ? { 'Content-Type': 'application/json', Accept: 'application/json' }
        : { 'Content-Type': 'application/x-www-form-urlencoded' }),
      ...headers,
    },
    body: json
      ? JSON.stringify({ ts: String(Date.now() - 60_000), ...fields })
      : new URLSearchParams({ ts: String(Date.now() - 60_000), ...fields }).toString(),
  });
  const logs = [];
  const log = { warn: (m) => logs.push(m), error: (m) => logs.push(m) };
  return handleSubscribe({
    request,
    env,
    log,
    ...fakeButtondown({ status: 201, body: { id: 'x' } }),
  }).then((response) => ({ response, logs }));
}

function sentBody(call) {
  return JSON.parse(call.init.body);
}

const GOOD = { email: 'person@example.com', project: 'ferroline', project_name: 'Ferroline' };

test('a valid request is sent to Buttondown and answers "check your inbox"', async () => {
  const { response } = await post(GOOD);
  assert.equal(response.status, 200);
  const data = await response.json();
  assert.equal(data.status, 'pending_confirmation');
  assert.match(data.title, /Check your inbox/);
  assert.ok(data.message.includes('person@example.com'));
  // Success is never claimed beyond "confirm first".
  assert.match(data.message, /not subscribed until you click/i);
});

test('the request to Buttondown carries the key, the address, the project and a tag', async () => {
  const upstream = fakeButtondown({ status: 201, body: {} });
  const request = new Request(`${ORIGIN}/api/subscribe`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Accept: 'application/json', Origin: ORIGIN },
    body: JSON.stringify(GOOD),
  });
  await handleSubscribe({ request, env: { BUTTONDOWN_API_KEY: KEY }, ...upstream });
  assert.equal(upstream.calls.length, 1);
  const call = upstream.calls[0];
  assert.equal(call.url, 'https://api.buttondown.com/v1/subscribers');
  assert.equal(call.init.headers.Authorization, `Token ${KEY}`);
  const body = sentBody(call);
  assert.equal(body.email_address, 'person@example.com');
  assert.deepEqual(body.tags, ['project-ferroline']);
  assert.equal(body.metadata.guild_project, 'ferroline');
  // Never ask Buttondown to skip the confirmation email.
  assert.notEqual(body.type, 'regular');
});

test('the API key and the email address never appear in a response or a log line', async () => {
  const upstream = fakeButtondown({ status: 500, body: { detail: 'boom person@example.com' } });
  const logs = [];
  const request = new Request(`${ORIGIN}/api/subscribe`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
    body: JSON.stringify(GOOD),
  });
  const response = await handleSubscribe({
    request,
    env: { BUTTONDOWN_API_KEY: KEY },
    log: { warn: (m) => logs.push(m), error: (m) => logs.push(m) },
    ...upstream,
  });
  const text = await response.text();
  assert.ok(!text.includes(KEY));
  assert.ok(!logs.join('\n').includes(KEY));
  assert.ok(!logs.join('\n').includes('person@example.com'));
});

test('without an API key the endpoint says it is not connected and sends nothing', async () => {
  const { response, logs } = await post(GOOD, { env: {} });
  assert.equal(response.status, 503);
  const data = await response.json();
  assert.equal(data.status, 'not_configured');
  assert.match(data.message, /cannot take email addresses/);
  assert.equal(logs.length, 1);
});

test('an invalid email is rejected before Buttondown is contacted', async () => {
  const upstream = fakeButtondown({ status: 201, body: {} });
  for (const email of ['', 'not-an-email', 'a@b', 'a b@example.com', 'x@'.padEnd(300, 'y')]) {
    const request = new Request(`${ORIGIN}/api/subscribe`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
      body: JSON.stringify({ ...GOOD, email }),
    });
    const response = await handleSubscribe({
      request,
      env: { BUTTONDOWN_API_KEY: KEY },
      ...upstream,
    });
    assert.equal(response.status, 400, `expected 400 for ${JSON.stringify(email)}`);
    assert.equal((await response.json()).status, 'invalid_email');
  }
  assert.equal(upstream.calls.length, 0);
});

test('a missing or malformed project slug is rejected', async () => {
  for (const project of ['', 'Ferroline', '../etc', 'a'.repeat(61), 'ok-slug']) {
    const upstream = fakeButtondown({ status: 201, body: {} });
    const request = new Request(`${ORIGIN}/api/subscribe`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
      body: JSON.stringify({ ...GOOD, project }),
    });
    const response = await handleSubscribe({
      request,
      env: { BUTTONDOWN_API_KEY: KEY },
      ...upstream,
    });
    if (project === 'ok-slug') {
      assert.equal(response.status, 200);
      assert.equal(sentBody(upstream.calls[0]).metadata.guild_project, 'ok-slug');
    } else {
      assert.equal(response.status, 400, `expected 400 for ${project}`);
      assert.equal((await response.json()).status, 'invalid_project');
      assert.equal(upstream.calls.length, 0);
    }
  }
});

test('a filled honeypot gets a success-shaped answer but nothing is sent', async () => {
  const upstream = fakeButtondown({ status: 201, body: {} });
  const request = new Request(`${ORIGIN}/api/subscribe`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
    body: JSON.stringify({ ...GOOD, website: 'http://spam.example' }),
  });
  const response = await handleSubscribe({
    request,
    env: { BUTTONDOWN_API_KEY: KEY },
    ...upstream,
  });
  assert.equal(response.status, 200);
  assert.equal((await response.json()).status, 'pending_confirmation');
  assert.equal(upstream.calls.length, 0);
});

test('a form submitted within two seconds of the page loading is asked to retry', async () => {
  const upstream = fakeButtondown({ status: 201, body: {} });
  const now = 1_800_000_000_000;
  for (const ts of [now - 500, now, now + 900]) {
    const request = new Request(`${ORIGIN}/api/subscribe`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
      body: JSON.stringify({ ...GOOD, ts: String(ts) }),
    });
    const response = await handleSubscribe({
      request,
      env: { BUTTONDOWN_API_KEY: KEY },
      now: () => now,
      ...upstream,
    });
    assert.equal(response.status, 400, `expected 400 for ts ${ts}`);
    assert.equal((await response.json()).status, 'too_quick');
  }
  assert.equal(upstream.calls.length, 0);

  // A timestamp far in the future cannot be judged, so it is not used.
  const future = new Request(`${ORIGIN}/api/subscribe`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
    body: JSON.stringify({ ...GOOD, ts: String(now + 3_600_000) }),
  });
  assert.equal(
    (
      await handleSubscribe({
        request: future,
        env: { BUTTONDOWN_API_KEY: KEY },
        now: () => now,
        ...upstream,
      })
    ).status,
    200,
  );
  assert.equal(upstream.calls.length, 1);
  upstream.calls.length = 0;

  // Without a timestamp (the no-JavaScript form) there is no timing check.
  const request = new Request(`${ORIGIN}/api/subscribe`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
    body: JSON.stringify(GOOD),
  });
  const response = await handleSubscribe({
    request,
    env: { BUTTONDOWN_API_KEY: KEY },
    now: () => now,
    ...upstream,
  });
  assert.equal(response.status, 200);
  assert.equal(upstream.calls.length, 1);
});

test('an address that already exists is reported as already subscribed', async () => {
  for (const code of ['subscriber_already_exists', 'email_already_exists']) {
    const upstream = fakeButtondown({ status: 400, body: { code } });
    const request = new Request(`${ORIGIN}/api/subscribe`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
      body: JSON.stringify(GOOD),
    });
    const response = await handleSubscribe({
      request,
      env: { BUTTONDOWN_API_KEY: KEY },
      ...upstream,
    });
    assert.equal(response.status, 200);
    assert.equal((await response.json()).status, 'already_subscribed');
  }
});

test('Buttondown refusing an address comes back as an invalid email', async () => {
  for (const answer of [
    { status: 400, body: { code: 'email_invalid' } },
    {
      // The shape Buttondown's documentation gives for a validation error.
      status: 422,
      body: {
        detail: [
          {
            type: 'string_pattern_mismatch',
            loc: ['body', 'payload', 'email_address'],
            msg: 'Bad',
          },
        ],
      },
    },
  ]) {
    const { response } = await withUpstream(answer);
    assert.equal(response.status, 400);
    assert.equal((await response.json()).status, 'invalid_email');
  }
});

test('a sign-up Buttondown refuses for another reason is not blamed on the address', async () => {
  // Codes from Buttondown's published list for this endpoint that say nothing
  // about how the address is written.
  for (const answer of [
    { status: 400, body: { code: 'ip_address_spammy', detail: 'Blocked by the firewall.' } },
    { status: 400, body: { code: 'email_blocked', detail: 'Blocked.' } },
    { status: 400, body: { code: 'subscriber_suppressed', detail: 'Suppressed.' } },
    { status: 400, body: { code: 'tag_invalid', detail: 'Bad tag.' } },
    { status: 400, body: { code: 'metadata_invalid', detail: 'Bad metadata.' } },
    {
      status: 422,
      body: {
        detail: [{ type: 'extra_forbidden', loc: ['body', 'payload', 'tags'], msg: 'No' }],
      },
    },
    { status: 400, body: { detail: 'Something without a code.' } },
  ]) {
    const { response, logs } = await refusedByButtondown(answer);
    assert.equal(response.status, 502, JSON.stringify(answer));
    const result = await response.json();
    assert.equal(result.status, 'provider_error');
    assert.equal(result.title, 'We could not sign you up');
    assert.ok(
      !JSON.stringify(logs).includes('person@example.com'),
      'log must not contain the address',
    );
    assert.ok(
      logs.some((line) => line.startsWith('subscribe: Buttondown')),
      'the failure is logged',
    );
  }
});

test('the log names the code Buttondown refused the sign-up with', async () => {
  const { logs } = await refusedByButtondown({
    status: 400,
    body: { code: 'ip_address_spammy', detail: 'Blocked by the firewall.' },
  });
  assert.ok(
    logs.some((line) => line.includes('ip_address_spammy')),
    logs.join('\n'),
  );
});

/** A valid sign-up that Buttondown answers with the given refusal. */
async function refusedByButtondown(answer) {
  const upstream = fakeButtondown(answer);
  const logs = [];
  const request = new Request(`${ORIGIN}/api/subscribe`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
    body: JSON.stringify(GOOD),
  });
  const response = await handleSubscribe({
    request,
    env: { BUTTONDOWN_API_KEY: KEY },
    log: { warn: (m) => logs.push(m), error: (m) => logs.push(m) },
    ...upstream,
  });
  return { response, logs };
}

test("Buttondown's daily sign-up limit, which arrives as a 400, is reported as temporary", async () => {
  // Their documentation: exceeding 100 sign-ups a day returns a 400 whose
  // body points to the bulk import endpoint.
  const { response, logs } = await refusedByButtondown({
    status: 400,
    body: { code: 'daily_limit', detail: 'Use POST /v1/imports to add many subscribers.' },
  });
  assert.equal(response.status, 503);
  assert.equal((await response.json()).status, 'rate_limited');
  assert.ok(
    logs.some((line) => line.includes('rate limit')),
    logs.join('\n'),
  );
});

test('rate limiting and a paused newsletter are reported as temporary', async () => {
  for (const [answer, expected] of [
    [{ status: 429, body: { code: 'rate_limited' } }, 'rate_limited'],
    [{ status: 400, body: { code: 'newsletter_not_accepting_subscribers' } }, 'not_accepting'],
  ]) {
    const { response } = await withUpstream(answer);
    assert.equal(response.status, 503);
    assert.equal((await response.json()).status, expected);
  }
});

test('a rejected key, a server error and a network failure are reported honestly', async () => {
  for (const answer of [
    { status: 401, body: { detail: 'Invalid API key.' } },
    { status: 403, body: { detail: 'Nope.' } },
    { status: 500, body: { detail: 'boom' } },
  ]) {
    const { response } = await withUpstream(answer);
    assert.equal(response.status, 502);
    const data = await response.json();
    assert.equal(data.status, 'provider_error');
    assert.match(data.message, /Nothing was saved/);
  }

  const request = new Request(`${ORIGIN}/api/subscribe`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
    body: JSON.stringify(GOOD),
  });
  const response = await handleSubscribe({
    request,
    env: { BUTTONDOWN_API_KEY: KEY },
    log: { warn() {}, error() {} },
    fetchImpl: async () => {
      throw new Error('ECONNRESET');
    },
  });
  assert.equal(response.status, 502);
  assert.equal((await response.json()).status, 'provider_error');
});

test('when Buttondown refuses tags the request is retried without them', async () => {
  const upstream = fakeButtondown((count, init) => {
    const body = JSON.parse(init.body);
    if (body.tags) {
      return new Response(JSON.stringify({ code: 'feature_disabled' }), {
        status: 403,
        headers: { 'Content-Type': 'application/json' },
      });
    }
    return new Response(JSON.stringify({ id: 'x' }), {
      status: 201,
      headers: { 'Content-Type': 'application/json' },
    });
  });
  const request = new Request(`${ORIGIN}/api/subscribe`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
    body: JSON.stringify(GOOD),
  });
  const logs = [];
  const response = await handleSubscribe({
    request,
    env: { BUTTONDOWN_API_KEY: KEY },
    log: { warn: (m) => logs.push(m), error: (m) => logs.push(m) },
    ...upstream,
  });
  assert.equal(response.status, 200);
  assert.equal(upstream.calls.length, 2);
  const second = sentBody(upstream.calls[1]);
  assert.equal(second.tags, undefined);
  assert.equal(second.metadata.guild_project, 'ferroline');
  assert.equal(logs.length, 1);
});

test('BUTTONDOWN_TAGS=0 sends no tag at all', async () => {
  const upstream = fakeButtondown({ status: 201, body: {} });
  const request = new Request(`${ORIGIN}/api/subscribe`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
    body: JSON.stringify(GOOD),
  });
  await handleSubscribe({
    request,
    env: { BUTTONDOWN_API_KEY: KEY, BUTTONDOWN_TAGS: '0' },
    ...upstream,
  });
  assert.equal(sentBody(upstream.calls[0]).tags, undefined);
});

test('the visitor IP is forwarded only when that is switched on', async () => {
  const headers = {
    'CF-Connecting-IP': '203.0.113.9',
    'X-Forwarded-For': '198.51.100.4, 10.0.0.1',
  };
  for (const [setting, expected] of [
    [undefined, undefined],
    ['1', '203.0.113.9'],
  ]) {
    const upstream = fakeButtondown({ status: 201, body: {} });
    const request = new Request(`${ORIGIN}/api/subscribe`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Accept: 'application/json', ...headers },
      body: JSON.stringify(GOOD),
    });
    const env = { BUTTONDOWN_API_KEY: KEY };
    if (setting) env.BUTTONDOWN_FORWARD_IP = setting;
    await handleSubscribe({ request, env, ...upstream });
    assert.equal(sentBody(upstream.calls[0]).ip_address, expected);
  }
});

test('the collision header is only sent when BUTTONDOWN_COLLISION is add', async () => {
  for (const setting of [undefined, 'add']) {
    const upstream = fakeButtondown({ status: 201, body: {} });
    const request = new Request(`${ORIGIN}/api/subscribe`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
      body: JSON.stringify(GOOD),
    });
    const env = { BUTTONDOWN_API_KEY: KEY };
    if (setting) env.BUTTONDOWN_COLLISION = setting;
    await handleSubscribe({ request, env, ...upstream });
    assert.equal(
      upstream.calls[0].init.headers['X-Buttondown-Collision-Behavior'],
      setting ? 'add' : undefined,
    );
  }
});

test('campaign parameters from the page address are passed to Buttondown', async () => {
  const upstream = fakeButtondown({ status: 201, body: {} });
  const request = new Request(`${ORIGIN}/api/subscribe`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Accept: 'application/json',
      Referer: `${ORIGIN}/projects/ferroline/?utm_source=github`,
    },
    body: JSON.stringify({
      ...GOOD,
      page_url: `${ORIGIN}/projects/ferroline/?utm_source=github&utm_medium=social`,
    }),
  });
  await handleSubscribe({ request, env: { BUTTONDOWN_API_KEY: KEY }, ...upstream });
  const body = sentBody(upstream.calls[0]);
  assert.equal(body.utm_source, 'github');
  assert.equal(body.utm_medium, 'social');
  // A page address on another site is not trusted.
  const other = new Request(`${ORIGIN}/api/subscribe`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
    body: JSON.stringify({ ...GOOD, page_url: 'https://evil.example/?utm_source=evil' }),
  });
  await handleSubscribe({ request: other, env: { BUTTONDOWN_API_KEY: KEY }, ...upstream });
  assert.equal(sentBody(upstream.calls[1]).utm_source, undefined);
  assert.equal(sentBody(upstream.calls[1]).referrer_url, `${ORIGIN}/projects/ferroline/`);
});

test('a post from another web site is refused', async () => {
  const upstream = fakeButtondown({ status: 201, body: {} });
  const request = new Request(`${ORIGIN}/api/subscribe`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Accept: 'application/json',
      Origin: 'https://evil.example',
    },
    body: JSON.stringify(GOOD),
  });
  const response = await handleSubscribe({
    request,
    env: { BUTTONDOWN_API_KEY: KEY },
    ...upstream,
  });
  assert.equal(response.status, 403);
  assert.equal(upstream.calls.length, 0);
});

test('a post is accepted from the address being served, even when SITE_URL names another one', async () => {
  // SITE_URL may point at a domain that is planned but not yet in use. That
  // must not lock every visitor out.
  const upstream = fakeButtondown({ status: 201, body: {} });
  const request = new Request('https://guild.pages.dev/api/subscribe', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Accept: 'application/json',
      Origin: 'https://guild.pages.dev',
    },
    body: JSON.stringify({ ts: String(Date.now() - 60_000), ...GOOD }),
  });
  const response = await handleSubscribe({
    request,
    env: { BUTTONDOWN_API_KEY: KEY, SITE_URL: 'https://planned.example' },
    ...upstream,
  });
  assert.equal(response.status, 200);
  assert.equal(upstream.calls.length, 1);
});

test('a post is also accepted from SITE_URL, for when the site answers on two addresses', async () => {
  const upstream = fakeButtondown({ status: 201, body: {} });
  const request = new Request('https://guild.pages.dev/api/subscribe', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Accept: 'application/json',
      Origin: 'https://planned.example',
    },
    body: JSON.stringify({ ts: String(Date.now() - 60_000), ...GOOD }),
  });
  const response = await handleSubscribe({
    request,
    env: { BUTTONDOWN_API_KEY: KEY, SITE_URL: 'https://planned.example/' },
    ...upstream,
  });
  assert.equal(response.status, 200);
  assert.equal(upstream.calls.length, 1);
});

test('an unusable SITE_URL does not block posts from the address being served', async () => {
  const upstream = fakeButtondown({ status: 201, body: {} });
  const request = new Request(`${ORIGIN}/api/subscribe`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Accept: 'application/json',
      Origin: ORIGIN,
    },
    body: JSON.stringify({ ts: String(Date.now() - 60_000), ...GOOD }),
  });
  const response = await handleSubscribe({
    request,
    env: { BUTTONDOWN_API_KEY: KEY, SITE_URL: 'not a url' },
    ...upstream,
  });
  assert.equal(response.status, 200);
  assert.equal(upstream.calls.length, 1);
});

test('the status page shows the year of the day it is served, not a typed-in one', async () => {
  const upstream = fakeButtondown({ status: 201, body: {} });
  const request = new Request(`${ORIGIN}/api/subscribe`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({ ...GOOD, ts: '' }).toString(),
  });
  const newYear2031 = Date.UTC(2031, 0, 1);
  const response = await handleSubscribe({
    request,
    env: { BUTTONDOWN_API_KEY: KEY },
    now: () => newYear2031,
    ...upstream,
  });
  const html = await response.text();
  assert.match(html, /© 2031 Guild\. Phase 0 validation build\./);
  assert.doesNotMatch(html, /© 2026/);
});

test('an ordinary form post gets a full status page with a link back', async () => {
  const { response } = await post(GOOD, { json: false });
  assert.equal(response.status, 200);
  assert.match(response.headers.get('content-type'), /text\/html/);
  const html = await response.text();
  assert.match(html, /<h1>Check your inbox<\/h1>/);
  assert.match(html, /href="https:\/\/preview\.example\/projects\/ferroline\/#subscribe"/);
  assert.match(html, /<strong>person@example.com<\/strong>/);
});

test('the status page escapes what it echoes', async () => {
  const upstream = fakeButtondown({ status: 201, body: {} });
  const request = new Request(`${ORIGIN}/api/subscribe`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({
      email: 'a<b@example.com',
      project: 'ferroline',
      project_name: '<script>alert(1)</script>',
      ts: '',
    }).toString(),
  });
  const response = await handleSubscribe({
    request,
    env: { BUTTONDOWN_API_KEY: KEY },
    ...upstream,
  });
  const html = await response.text();
  assert.ok(!html.includes('<script>alert(1)</script>'));
  assert.ok(html.includes('&lt;script&gt;alert(1)&lt;/script&gt;'));
});

test('a malformed or oversized body is rejected without reaching Buttondown', async () => {
  const upstream = fakeButtondown({ status: 201, body: {} });
  const cases = [
    ['{not json', { 'Content-Type': 'application/json' }, 400],
    ['[1,2,3]', { 'Content-Type': 'application/json' }, 400],
    ['x'.repeat(5000), { 'Content-Type': 'application/x-www-form-urlencoded' }, 413],
  ];
  for (const [body, headers, expected] of cases) {
    const request = new Request(`${ORIGIN}/api/subscribe`, { method: 'POST', headers, body });
    const response = await handleSubscribe({
      request,
      env: { BUTTONDOWN_API_KEY: KEY },
      ...upstream,
    });
    assert.equal(response.status, expected, `expected ${expected} for ${body.slice(0, 12)}`);
  }
  assert.equal(upstream.calls.length, 0);
});

test('other methods are refused with a 405 that names POST', async () => {
  const response = await handleRoute({
    request: new Request(`${ORIGIN}/api/subscribe`, { method: 'GET' }),
    env: { BUTTONDOWN_API_KEY: KEY },
  });
  assert.equal(response.status, 405);
  assert.equal(response.headers.get('Allow'), 'POST');
  assert.equal((await onRequest({ request: new Request(`${ORIGIN}/api/subscribe`) })).status, 405);
});

async function withUpstream(answer) {
  const upstream = fakeButtondown(answer);
  const request = new Request(`${ORIGIN}/api/subscribe`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
    body: JSON.stringify(GOOD),
  });
  const response = await handleSubscribe({
    request,
    env: { BUTTONDOWN_API_KEY: KEY },
    log: { warn() {}, error() {} },
    ...upstream,
  });
  return { response, upstream };
}
