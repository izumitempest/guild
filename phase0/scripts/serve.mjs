#!/usr/bin/env node
/**
 * Minimal hosting adapter for the Phase 0 site: static pages plus the
 * subscription endpoint, in one Node process with no dependencies.
 *
 * Use this on any machine that can run Node when you are not deploying to
 * Cloudflare Pages. Cloudflare Pages runs the same endpoint file as a Pages
 * Function without this adapter.
 *
 *   PORT=8080 SITE_URL=https://my-preview.example BUTTONDOWN_API_KEY=... \
 *     node phase0/scripts/serve.mjs
 *
 * It is meant for a small pilot, not for heavy traffic. Put a reverse proxy
 * with HTTPS in front of it.
 */
import http from 'node:http';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import { handleRoute } from '../functions/api/subscribe.js';
import { serveStatic, sendNotFound, toWebRequest, writeWebResponse } from './lib/static-server.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const DIST = path.join(ROOT, 'dist');
const PORT = Number(process.env.PORT ?? 8080);

const env = {
  BUTTONDOWN_API_KEY: process.env.BUTTONDOWN_API_KEY ?? '',
  SITE_URL: process.env.SITE_URL ?? '',
  BUTTONDOWN_TAGS: process.env.BUTTONDOWN_TAGS ?? '',
  BUTTONDOWN_FORWARD_IP: process.env.BUTTONDOWN_FORWARD_IP ?? '',
  BUTTONDOWN_COLLISION: process.env.BUTTONDOWN_COLLISION ?? '',
};

const server = http.createServer(async (req, res) => {
  const url = new URL(req.url ?? '/', `http://${req.headers.host ?? 'localhost'}`);

  if (url.pathname === '/api/subscribe') {
    const response = await handleRoute({ request: toWebRequest(req, url), env });
    writeWebResponse(res, response).catch(() => res.destroy());
    return;
  }
  if (!['GET', 'HEAD'].includes(req.method ?? '')) {
    res.writeHead(405, { Allow: 'GET, HEAD' });
    res.end();
    return;
  }
  if (!(await serveStatic(DIST, req, res, url))) sendNotFound(res, DIST);
});

server.listen(PORT, () => {
  const configured = env.BUTTONDOWN_API_KEY
    ? 'configured'
    : 'NOT configured (set BUTTONDOWN_API_KEY)';
  console.log(`Serving ${DIST} on http://localhost:${PORT}. Email subscriptions: ${configured}.`);
});
