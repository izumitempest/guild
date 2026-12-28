# 2026-12-28 — Second Phase 0 session: email, deployment prep, visual review

## Task

Session log for the work after the product owner's review. The review said the
implementation was substantially complete but the validation requirements were
not met, and asked for:

1. A Buttondown email integration prepared for configuration.
2. Deployment preparation (preview if credentials exist, otherwise exact steps).
3. GitHub: push if authenticated access exists, otherwise a verified bundle.
4. A real visual review of all eight pages at five viewport sizes.
5. The full test suite run against current code.
6. Preparation for the real creator experiment.
7. A list of what is missing for the privacy and launch documents.

## Baseline before any change

Recorded before touching code. The sandbox had been recreated since the last
session, which wiped the Playwright browser that had been downloaded.

| Check                                                        | First run                                  | After installing the browser                            |
| ------------------------------------------------------------ | ------------------------------------------ | ------------------------------------------------------- |
| `npm run lint`                                               | Passed                                     | not re-run                                              |
| `node --test "phase0/tests/unit/*.test.mjs"`                 | 25 passed, 0 failed, 0 skipped             | not re-run                                              |
| Browser tests, restarted site                                | **37 failed** (browser executable missing) | **37 passed**                                           |
| First attempt `npm test`                                     | **48 failed, 1 passed** (same cause)       | **49 passed**                                           |
| `npm run validate:html` (first attempt only)                 | Passed                                     | not re-run                                              |
| `html-validate` on `phase0/dist` (not wired into any script) | **4 errors**                               | not re-run                                              |
| `node phase0/scripts/render-og.mjs`                          | Failed (browser missing)                   | Rendered 5 cards, byte-identical to the committed files |

Two real findings came out of the baseline:

- **Invalid HTML in the repository panel.** I had put `<div>` elements inside
  a `<span>` for the language row. Nothing caught it because the restarted
  site's output was never run through `html-validate`. The validation script
  only covered the first attempt's `dist/`.
- **The README never said to install the Playwright browser.** On a fresh
  machine both browser suites fail until `npx playwright install chromium` has
  run. Added to the README setup steps.

Also found while reading the status documents: `CURRENT-STATE.md` had garbled
leftover lines from a script update in the last session (fragments of old
bullets under "What does not work" and "What is being built now"). Fixed in
this session.

## Credentials check

| Thing                                            | Available here?                               |
| ------------------------------------------------ | --------------------------------------------- |
| Cloudflare API token or account ID               | No                                            |
| `wrangler`                                       | Not installed                                 |
| GitHub token, `gh`, SSH key or credential helper | No                                            |
| Buttondown API key                               | No (expected; the account does not exist yet) |

So no preview deployment and no push are possible from this environment. The
work prepares both so they are one step away.

## Email subscriptions (Buttondown)

### What I learned from Buttondown's documentation first

- Double opt-in is mandatory by default. A new subscriber is "unactivated"
  until they click the confirmation link. There is no setting to get wrong.
- Their embed form must stay a normal HTML form and must not be sent with
  `fetch`, because their answer can require a CAPTCHA or show a validation
  error. The visitor leaves our page and the states are Buttondown's.
- Their API (`POST /v1/subscribers`) creates the subscriber unconfirmed and
  sends the same confirmation email. Default limit: 100 requests a day.
  Creating tags may need a paid plan. They recommend forwarding the visitor's
  IP address for their abuse checks.

### What was built

Decision 0003 records the reasoning. In short:

- `phase0/functions/api/subscribe.js`: the endpoint. It validates the address
  and the project, applies two bot checks (a hidden field only bots fill in,
  and refusing forms sent within two seconds of the page loading), refuses
  posts from other sites, then calls Buttondown. It never logs an email address
  or the API key, and never claims success unless Buttondown accepted the
  address. It answers in JSON for the script or a full status page for a plain
  form post. The same file runs as a Cloudflare Pages Function and under Node.
- `phase0/assets/scripts/subscribe.js`: sends the form in the background and
  shows the status inline. Without JavaScript the form posts normally.
- The form on every project page is enabled and posts to `/api/subscribe`. The
  old disabled form is gone. If no API key is configured, submitting it says
  "Email following is not connected yet" and sends nothing.
- `phase0/scripts/lib/static-server.mjs`, `phase0/scripts/serve.mjs`: a small
  Node adapter that serves the pages and the endpoint for hosting without
  Cloudflare.
- `phase0/tests/support/server.mjs`: the test server. It runs the real
  endpoint against a stand-in for Buttondown that picks its answer from the
  part of the address before the `@`, so no email can be sent from tests.
- The build no longer invents a domain. Without `SITE_URL` it leaves canonical
  and social URLs out of the pages; with it, the URLs follow it.
- `docs/phase-0/email-setup.md`: what the product owner has to do, the exact
  settings, the environment variables, an 11-step end-to-end test to run once
  the account exists, and the decisions that need the account.
- Both notices now name Buttondown and say what is passed to it.

### Problems hit and fixes

1. I removed the values that fill the page template's `{{title}}` and similar
   tokens by mistake while changing how head links are built. The build failed.
   Restored them.
2. A string literal in `sections.mjs` was broken by my edit. Fixed.
3. Both Node adapters sent every request to the catch-all handler, which
   answers 405. Added a small router that sends POST to the subscription
   handler, the same way Pages Functions does.
4. The static server looked for `distindex.html` for directory addresses (a
   missing slash), so every page was a 404 in the browser tests. Fixed.
5. The test server passed the whole stand-in object where a function was
   expected, so the endpoint saw a provider failure. The endpoint behaved
   correctly; the wiring was wrong. Fixed.
6. Browser tests submitted the form within two seconds of page load, which the
   bot check correctly refused. The tests now age the form's timestamp first.
7. The tests that inspect the stand-in's call log raced with each other and
   called the wrong reset address. They now run one at a time and the reset
   route matches.
8. The timing check let any future timestamp through. It now treats a small
   negative age as "too quick" and only ignores timestamps far in the future.
9. ESLint needed the standard web and Node globals declared for the new files,
   and flagged two unused variables. Fixed.

### Commands run and results (after the fixes)

| Command                                                                                                                       | Result                                                                                                                                                         |
| ----------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `npm run lint`                                                                                                                | Passed                                                                                                                                                         |
| `node --test "phase0/tests/unit/*.test.mjs"`                                                                                  | **46 passed**, 0 failed, 0 skipped (24 for the build, 22 for the endpoint)                                                                                     |
| `npm run validate:html:p0`                                                                                                    | Passed                                                                                                                                                         |
| `npx playwright test --config phase0/playwright.config.mjs`                                                                   | **67 passed**, 0 failed, 0 skipped (now at five widths: 1440, 1280, 768, 390, 360)                                                                             |
| `node phase0/scripts/render-og.mjs`                                                                                           | Rendered 5 cards, identical to the committed files                                                                                                             |
| `npm run serve:p0` without an API key, then a form post                                                                       | 503, "Email following is not connected yet"                                                                                                                    |
| `npm run serve:p0` with a deliberately invalid key, one post to the real Buttondown API with a reserved `example.com` address | Buttondown answered HTTP 401 `authentication_invalid`; the visitor got "We could not sign you up"; the log line names the cause without the key or the address |

### Not verified

Everything that needs the real Buttondown account: that the confirmation email
is sent and arrives, what the confirmation click lands on, subscriber states
and tags in the dashboard, unsubscribe, and one address following several
projects. Also not verified: deployment to Cloudflare Pages.
