# Known issues

Things that are broken, unverified or missing, and that we are not fixing in the
current task. Each entry says why it is still open. Remove an entry when it is
fixed and mention the fix in the changelog.

Format: ID, what is wrong, where, evidence, why it is open, what closes it.

## K1. Subscribe form posts to a placeholder address

- **Where**: `src/partials/subscribe-form.html` on `main` (first Phase 0 attempt).
- **What**: The form action is
  `https://buttondown.com/api/emails/embed-subscribe/REPLACE_WITH_BUTTONDOWN_USER`.
  No Buttondown account was ever connected.
- **Evidence**: Read in the source. `tests/subscribe.spec.js` passes because it
  asserts the placeholder URL itself and intercepts the request before it leaves
  the browser. No real email has ever been sent from this form.
- **Why open**: `main` is left untouched by decision 0001. The restarted site
  under `phase0/` has its own integration (see K9).
- **Closed by**: Either the first attempt is retired (decision 0001 says it
  will be), or a real account, the real endpoint in the form, and a manual
  double opt-in run recorded in a log entry.

## K2. Confirmation landing pages do not exist

- **Where**: first Phase 0 attempt, `src/pages/`.
- **What**: `docs/phase-0/subscription-verification.md` says `/subscribed/` and
  `/unsubscribed/` "ship with the wiring milestone". They were never created.
- **Why open**: On `main`, which is left untouched. On the restarted site these
  pages are provided by Buttondown and are covered by K9.

## K3. README describes documents that do not exist (CLOSED 2026-12-28)

- **Where**: `README.md` on `main`.
- **What**: It lists `docs/phase-0/deployment.md` and says the folder holds
  deployment, measurement, creator interview and launch checklist guides. Only
  `subscription-verification.md` exists.
- **Closed**: `README.md` was rewritten on 2026-12-28 to describe the
  development log, the restarted site and the first attempt accurately.

## K4. Four of the eight Phase 0 deliverables are missing (CLOSED 2026-12-28)

- **Where**: first Phase 0 attempt.
- **What**: Spec §30.2 lists eight deliverables. Present: five pages, five
  preview images, an (unconfigured) subscribe form, a verification procedure.
  Missing: privacy and subscription notices, creator interview questions, the
  measurement worksheet, the hosting and launch checklist. The double opt-in
  flow is unverified (K1).
- **Closed**: the notices, interview questions, measurement worksheet and
  launch checklist were written on 2026-12-28. The email flow (deliverables 3
  and 4) still does not work; that is tracked as K1 and K2 and in
  `CURRENT-STATE.md`.

## K5. Font licence text is not shipped with the font files (CLOSED 2026-12-28)

- **Where**: `src/assets/fonts/*.woff2` on `main`.
- **What**: Fraunces, Inter and JetBrains Mono are licensed under the SIL Open
  Font License (confirmed from the font name tables). The OFL requires the
  licence to travel with the files. The repo only contains the project's
  proprietary `LICENSE`.
- **Closed**: the restart copies the fonts into `phase0/assets/fonts` together
  with the three OFL licence files (`OFL-fraunces.txt`, `OFL-inter.txt`,
  `OFL-jetbrains-mono.txt`). The copy under `src/assets/fonts` on `main` is
  unchanged.

## K6. No GitHub push access from the development environment

- **What**: The development sandbox can read the public repository over HTTPS
  but has no GitHub credentials and no `gh` CLI. Commits made here stay local
  until the product owner pushes them or provides access. The hand-over is a
  Git bundle outside the repository, verified by fetching it into a clean
  clone.
- **Why open**: Needs a credential or a connected GitHub plugin. Not something
  engineering can fix alone.

## K7. No PostgreSQL, Redis or Docker in the development environment

- **What**: The sandbox has no root access and none of these are installed.
- **Why open**: Phase 0 does not need them. This must be solved before Phase 1
  ("PostgreSQL integration") can be tested properly. Options: a user-space
  PostgreSQL build, or a database the product owner provides.

## K8. GitHub REST API is rate-limited from this environment

- **What**: Unauthenticated requests to `api.github.com` return 403 (shared IP
  has exhausted the limit). Plain `git` over HTTPS works.
- **Why open**: Does not block anything in Phase 0. Phase 2 (GitHub integration)
  tests are specified as mocked, so no live access is needed for the test suite,
  but a real end-to-end check will need a token.

## K9. Email following on the restarted site is not tested against the real Buttondown account

- **Where**: `phase0/functions/api/subscribe.js`, `phase0/assets/scripts/subscribe.js`.
- **What**: The integration is complete and tested against a stand-in for
  Buttondown (47 unit tests, 84 browser tests). No confirmation email has ever
  been sent from this site. Subscriber states, tags, the confirmation landing
  page, unsubscribing and one address following several projects are unverified.
- **Evidence**: `docs/phase-0/email-setup.md` lists what has and has not been
  verified. One real request to Buttondown with an invalid key was refused
  with HTTP 401 and reported honestly to the visitor.
- **Why open**: The Buttondown account does not exist. No API key is available.
- **Closed by**: The 11-step end-to-end test in `email-setup.md`, run with a
  real address, recorded in a log entry.

## K10. The restarted site is not deployed anywhere

- **What**: No Cloudflare credentials in the development environment. The site
  and the email endpoint were run in Wrangler's local runtime and checked
  there.
- **Why open**: Needs a Cloudflare account and a login.
- **Closed by**: Following `docs/phase-0/deployment.md` and recording the
  result in a log entry.

## K11. The CI deploy job deploys the first attempt's site, not the restarted one

- **Where**: `.github/workflows/ci.yml`, job "Deploy to Cloudflare Pages
  (staging)".
- **What**: On a push to `main`, with Cloudflare secrets set, it uploads `dist/`
  from `npm run build` (the first attempt) to a Pages project named
  `guild-phase0`.
- **Why open**: Changing what is deployed is the product owner's decision (Q10).
  Pull requests do not trigger it, and `main` is untouched.

## K12. The form has no CAPTCHA

- **Where**: `phase0/functions/api/subscribe.js`.
- **What**: Abuse protection is a hidden field, a two-second minimum time on
  page and a same-site check. A bot that waits and posts from the site's own
  pages is not stopped; Buttondown's own abuse checks are the next line.
- **Why open**: Enough for five preview pages. Cloudflare Turnstile is the
  planned addition if abuse happens, and it can only be tested on Cloudflare.

## K13. The build only produces sample pages

- **Where**: `phase0/scripts/lib/data.mjs` (`sample must be true`).
- **What**: A real project page cannot be built until the build accepts
  non-sample projects, shows no sample banner on them and keeps them out of
  search engines until the launch decision.
- **Why open**: Deliberate during design testing. Needed before the creator
  experiment's first real page; listed in
  `docs/phase-0/creator-experiment-plan.md`.

## K14. The GitHub-connected Pages route is not prepared

- **What**: See open question Q10. Only the Wrangler route is documented and
  checked locally.
- **Why open**: Needs a decision and an account to test with.
