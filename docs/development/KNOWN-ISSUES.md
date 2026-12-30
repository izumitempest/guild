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

## K6. No way to push Git history from the development environment (CLOSED 2026-12-30)

- **What**: The development sandbox can read the public repository over HTTPS
  but has no GitHub credential for `git push` and no `gh` CLI. Since
  2026-12-30 a GitHub MCP connection exists: it authenticates as the
  repository's owner with admin and push permission, and it can read
  everything, create commits file by file, create a branch that points at a
  commit GitHub already has, and manage pull requests. It has no tool that
  uploads Git objects (blobs, trees, commits, refs) or runs a push. The
  branch `restart/phase-0` therefore still exists only in the development
  environment and in the Git bundle. Rebuilding its commits through the API
  would give them new SHAs and was ruled out by the product owner.
- **Evidence**: `docs/development/logs/2026-12-30-github-connection-check.md`:
  GitHub has no commit `0d58141` and no branch `restart/phase-0`; `main` is at
  `4eddae5`.
- **Closed**: the product owner provided a fine-grained personal access token
  on 2026-12-30; the branch was pushed with `git push` as a new branch at
  `ee3d472` (12 commits beyond `main`, SHAs unchanged) and verified from
  GitHub's side (`docs/development/logs/2026-12-30-branch-published.md`).
  `main` unchanged, no workflow ran, visibility unchanged. The token was used
  once and not kept, so a later push from the development environment needs a
  credential again; that is not an issue while nothing else needs pushing.

## K7. No PostgreSQL, Redis or Docker in the development environment

- **What**: The sandbox has no root access and none of these are installed.
- **Why open**: Phase 0 does not need them. This must be solved before Phase 1
  ("PostgreSQL integration") can be tested properly. Options: a user-space
  PostgreSQL build, or a database the product owner provides.

## K8. GitHub REST API is rate-limited from this environment

- **What**: Unauthenticated requests to `api.github.com` from the development
  environment return 403 (shared IP has exhausted the limit). Plain `git` over
  HTTPS works. Requests through the GitHub MCP connection (since 2026-12-30)
  are authenticated and are not affected.
- **Why open**: Does not block anything in Phase 0. Phase 2 (GitHub integration)
  tests are specified as mocked, so no live access is needed for the test suite,
  but a real end-to-end check will need a token.

## K9. Email following on the restarted site is not tested against the real Buttondown account

- **Where**: `phase0/functions/api/subscribe.js`, `phase0/assets/scripts/subscribe.js`.
- **What**: The integration is complete and tested against a stand-in for
  Buttondown (54 unit tests, 84 browser tests on 2026-12-29). No confirmation
  email has ever been sent from this site. Subscriber states, tags, the
  confirmation landing page, unsubscribing and one address following several
  projects are unverified. The handling of Buttondown's error answers was
  checked against their published API description on 2026-12-29 and three
  corrections were made, but none of them has been exercised against the real
  service.
- **Evidence**: `docs/phase-0/email-setup.md` lists what has and has not been
  verified. Two real requests to Buttondown with an invalid key were refused
  with HTTP 401 (`authentication_invalid`); the second, sent through our
  endpoint, was reported to the visitor as "We could not sign you up" and the
  log line named neither the key nor the address.
- **Why open**: The Buttondown account does not exist. No API key is available.
- **Closed by**: The 17-step end-to-end test in `email-setup.md`, run with a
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

## K15. Short pages leave the lower part of the screen empty

- **Where**: every short page, for example the not-found page and the
  subscription status page at 1440 × 900.
- **What**: The footer follows the content and the space below it stays empty,
  because the page sets a minimum height but does not place the footer at the
  bottom of the screen. At 1440 × 900 the not-found page's content ends at
  about row 611 of 900.
- **Evidence**: `artifacts/visual-qa/2026-12-28/404-desktop-1440x900-full.png`
  and `status-page-no-javascript-desktop.png`; measured on 2026-12-29.
- **Why open**: It is consistent across pages and not a defect in any one
  page. The product owner's instruction for the final verification was not to
  redesign anything. Whether the footer should sit at the bottom of the screen
  is a design decision.
- **Closed by**: A decision. If wanted, it is a small change to the page
  layout styles, to be checked at all five sizes.

## K16. The visual review was made by the development agent, in one browser engine and one colour scheme

- **What**: Every screenshot in `artifacts/visual-qa/2026-12-28/` was opened
  and judged by the development agent (see `INVENTORY.md` there for the size
  each was viewed at). No person has looked at the pages. Only headless
  Chromium was used, so Firefox, Safari and real phones were not checked.
  Only the dark colour scheme exists. Several form states were never captured
  as a picture and are covered by automated tests only.
- **Why open**: Nobody other than the agent is available in the development
  environment, and no other browser engine is installed.
- **Closed by**: The product owner and the first creators looking at the
  deployed preview on their own devices; optionally an engineering task to run
  the browser tests in Firefox and WebKit.

## K17. The manifest of the visual review of 28 December 2026 has two gaps

- **Where**: `artifacts/visual-qa/2026-12-28/manifest.json`.
- **What**: It does not record which browser build produced the screenshots,
  and it labels the status page's viewport "desktop-1440x800" when the picture
  is 1440 × 900.
- **Why open**: The manifest is a record of a past capture and is not edited by
  hand. The capture script records the browser and the time from 2026-12-29,
  and a second capture with Chromium 160.0.8195.19 is recorded in
  `recheck-2026-12-29.json` next to it; its 106 images are pixel-identical to
  the committed ones.
- **Closed by**: Nothing needed; the next visual review produces a complete
  manifest.
