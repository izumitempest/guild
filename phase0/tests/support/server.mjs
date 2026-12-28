/* Test server for browser tests: the built site, the real subscription
   endpoint, and a stand-in for Buttondown's API so no email is ever sent.
 *
 * The stand-in chooses its answer from the part of the address before the @:
 *   ok@…         201 created
 *   taken@…      400 subscriber_already_exists
 *   limited@…    429 rate_limited
 *   broken@…     500
 *   tagplan@…    403 feature_disabled when tags are sent, 201 without tags
 *   badkey@…     401 (the endpoint's key was rejected)
 *   paused@…     400 newsletter_not_accepting_subscribers
 * Any other address is accepted (201).
 *
 * GET /__test/calls returns the requests the stand-in received, with email
 * addresses removed, so tests can check what was and was not forwarded.
 *
 * Start with --no-key to run the endpoint without BUTTONDOWN_API_KEY. */

import http from 'node:http';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import { handleRoute } from '../../functions/api/subscribe.js';
import {
  serveStatic,
  sendNotFound,
  toWebRequest,
  writeWebResponse,
} from '../../scripts/lib/static-server.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const DIST = path.join(ROOT, 'dist');

export function createButtondownStub() {
  const calls = [];

  async function stub(url, init) {
    const body = JSON.parse(init.body);
    const local = String(body.email_address).split('@')[0];
    const tags = body.tags ?? [];
    calls.push({
      path: new URL(url).pathname,
      method: init.method,
      local,
      hasAuth: /^Token \S+$/.test(init.headers.Authorization ?? ''),
      tags,
      metadata: body.metadata ?? null,
      referrer_url: body.referrer_url ?? null,
      utm_source: body.utm_source ?? null,
      ip_address: body.ip_address ?? null,
      collision: init.headers['X-Buttondown-Collision-Behavior'] ?? null,
    });
    const json = (status, payload) =>
      new Response(JSON.stringify(payload), {
        status,
        headers: { 'Content-Type': 'application/json' },
      });

    if (local === 'tagplan' && tags.length > 0) {
      return json(403, {
        code: 'feature_disabled',
        detail: 'Tags are not available on your plan.',
      });
    }
    if (local === 'taken') return json(400, { code: 'subscriber_already_exists' });
    if (local === 'limited') return json(429, { code: 'rate_limited' });
    if (local === 'broken') return json(500, { detail: 'Something exploded.' });
    if (local === 'badkey') return json(401, { detail: 'Invalid API key.' });
    if (local === 'paused') return json(400, { code: 'newsletter_not_accepting_subscribers' });
    return json(201, { id: 'sub_test', email_address: body.email_address, type: 'unactivated' });
  }

  return { stub, calls };
}

export function createTestServer({ standin, withKey = true, fixedNow = null } = {}) {
  const env = withKey
    ? { BUTTONDOWN_API_KEY: 'test-key-not-real', SITE_URL: process.env.TEST_SITE_URL ?? '' }
    : {};

  return http.createServer(async (req, res) => {
    const url = new URL(req.url ?? '/', `http://${req.headers.host ?? 'localhost'}`);

    if (url.pathname === '/__test/calls' && req.method === 'GET') {
      res.writeHead(200, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify(standin.calls));
      return;
    }
    if (url.pathname === '/__test/calls/reset' && req.method === 'POST') {
      standin.calls.length = 0;
      res.writeHead(204);
      res.end();
      return;
    }
    if (url.pathname === '/api/subscribe') {
      const request = toWebRequest(req, url);
      try {
        const response = await handleRoute({
          request,
          env,
          // handleSubscribe reads these extras; the Pages entry point does not use them.
          fetchImpl: standin.stub,
          now: fixedNow ?? Date.now,
          log: { warn() {}, error() {} },
        });
        await writeWebResponse(res, response);
      } catch (error) {
        res.writeHead(500, { 'Content-Type': 'text/plain' });
        res.end(`test server error: ${error.message}`);
      }
      return;
    }
    if (!['GET', 'HEAD'].includes(req.method ?? '')) {
      res.writeHead(405);
      res.end();
      return;
    }
    if (!(await serveStatic(DIST, req, res, url))) sendNotFound(res, DIST);
  });
}

// Only start listening when run directly (not when imported by tests).
if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const withKey = !process.argv.includes('--no-key');
  const port = Number(process.env.PORT ?? (withKey ? 4174 : 4175));
  const standin = createButtondownStub();
  createTestServer({ standin, withKey }).listen(port, () => {
    console.log(
      `test server on http://127.0.0.1:${port} (email ${withKey ? 'configured' : 'NOT configured'})`,
    );
  });
}
