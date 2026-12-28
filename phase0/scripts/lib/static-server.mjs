/* Static file serving for the built Phase 0 site, shared by scripts/serve.mjs
   (a small hosting adapter) and the test server. Standard library only. */

import { createReadStream } from 'node:fs';
import { stat } from 'node:fs/promises';
import path from 'node:path';

const TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.mjs': 'text/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.png': 'image/png',
  '.svg': 'image/svg+xml',
  '.ico': 'image/x-icon',
  '.txt': 'text/plain; charset=utf-8',
  '.woff2': 'font/woff2',
  '.webmanifest': 'application/manifest+json',
};

/** @returns {string|null} the file path that serves this URL path, or null. */
export async function resolveStatic(distDir, pathname) {
  let relative;
  try {
    relative = decodeURIComponent(pathname);
  } catch {
    return null;
  }
  if (relative.includes('\0')) return null;

  const root = path.resolve(distDir);
  const base = path.resolve(root, `.${relative}`);
  if (base !== root && !base.startsWith(root + path.sep)) return null;

  const index = path.join(base, 'index.html');
  const candidates = relative.endsWith('/') ? [index] : [base, index];
  for (const candidate of candidates) {
    try {
      const info = await stat(candidate);
      if (info.isFile()) return candidate;
    } catch {
      // try the next candidate
    }
  }
  return null;
}

/** Serve one request. Returns true when a file was sent. */
export async function serveStatic(distDir, req, res, url) {
  const file = await resolveStatic(distDir, url.pathname);
  if (!file) return false;

  const headers = {
    'Content-Type': TYPES[path.extname(file).toLowerCase()] ?? 'application/octet-stream',
    // Every Phase 0 page uses sample data, so every page stays out of search
    // indexes. The same rule is in dist/_headers for Cloudflare Pages.
    'X-Robots-Tag': 'noindex, nofollow',
  };
  if (url.pathname.startsWith('/assets/')) headers['Cache-Control'] = 'public, max-age=3600';
  res.writeHead(200, headers);
  if (req.method === 'HEAD') {
    res.end();
    return true;
  }
  createReadStream(file).pipe(res);
  return true;
}

export function sendNotFound(res, url) {
  const body = `<!doctype html><html lang="en"><head><meta charset="utf-8"><title>Not found — Guild</title><link rel="stylesheet" href="/assets/site.css"></head><body><main class="container doc"><h1>Not found</h1><p>There is no page at <code>${escapeHtml(url.pathname)}</code>.</p><p><a href="/">All projects</a></p></main></body></html>`;
  res.writeHead(404, {
    'Content-Type': 'text/html; charset=utf-8',
    'X-Robots-Tag': 'noindex, nofollow',
  });
  res.end(body);
}

function escapeHtml(value) {
  return String(value).replace(
    /[&<>"']/g,
    (ch) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[ch],
  );
}

/** Write a web Response to a Node response object. */
export async function writeWebResponse(res, response) {
  const headers = Object.fromEntries(response.headers.entries());
  res.writeHead(response.status, headers);
  const buffer = Buffer.from(await response.arrayBuffer());
  res.end(buffer);
}

/** Build a web Request from an incoming Node request. */
export function toWebRequest(req, url) {
  const hasBody = !['GET', 'HEAD'].includes(req.method ?? 'GET');
  return new Request(url, {
    method: req.method,
    headers: req.headers,
    body: hasBody ? req : undefined,
    duplex: hasBody ? 'half' : undefined,
    signal: req.signal,
  });
}
