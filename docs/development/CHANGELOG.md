# Changelog

One line per change, newest first. Full explanations are in `logs/`, decisions
in `decisions/`.

## 2026-12-30

GitHub connection check and publication of the branch. Logs:
`logs/2026-12-30-github-connection-check.md`,
`logs/2026-12-30-branch-published.md`.

### Published (30 December)

- Branch `restart/phase-0` pushed to GitHub at `ee3d472` as a new branch with
  its history unchanged (12 commits beyond `main`; the 11 verified commits up
  to `0d58141` plus one log entry), with a fine-grained token the product
  owner provided for this purpose. Verified from GitHub's side: same SHAs,
  `main` unchanged at `4eddae5`, no workflow run, visibility unchanged.
  Nothing merged, no pull request opened. K6 closed.

### Documentation (GitHub connection check)

- The GitHub MCP connection (server version 19.8.0-pre, 45 GitHub tools) was
  inspected: it authenticates as the repository's owner with admin and push
  permission, and can read the repository, create commits file by file, create
  branches that point at commits GitHub already has, and manage pull requests.
  It cannot upload Git history. The branch `restart/phase-0` was therefore
  **not** published and nothing was written to GitHub; rebuilding the commits
  through the API was ruled out. GitHub still has only `main` at `4eddae5`.
- The log contains the exact commands for publishing the branch from the
  bundle with a plain `git push`. K6 and K8 reworded; `CURRENT-STATE.md`
  points to the push step.

## 2026-12-29

Final verification and handover. Log: `logs/2026-12-29-final-verification.md`.

### Fixed (final verification)

- The email endpoint no longer reports a sign-up that Buttondown refused for a
  reason unrelated to the address (its sign-up firewall, a blocked or
  suppressed address, a wrong tag) as "That address does not look right".
  Such a refusal is now "We could not sign you up", with Buttondown's code in
  the log and no address in it.
- Buttondown's daily sign-up limit, which their documentation says arrives as
  HTTP 400 whose body points to the bulk import endpoint, is now reported as
  "Too many sign-ups right now" instead of as a failure.
- The email endpoint accepts posts from the address it is actually served at
  as well as from `SITE_URL`, so a `SITE_URL` that names an address not yet
  pointing at the site cannot lock every visitor out.
- The year in the subscription status page's footer was typed in as 2026. It
  is now taken from the day the page is served, as on the other pages, and a
  unit test with a fixed clock checks it.
- Nine unit tests added for the endpoint (29 for the endpoint, 54 in total).

### Added (final verification)

- `docs/phase-0/creator-content-and-repository.md`: what is public today, why
  that matters for real creators, three options and a recommendation (make the
  repository private before recruiting). Nothing was changed.
- `artifacts/visual-qa/2026-12-28/INVENTORY.md`: one row per screenshot with
  page, viewport, size, whether it was opened on each review day and at what
  scale, and the automated results. `recheck-2026-12-29.json`: the manifest of
  a second capture from the final code, pixel-identical to the committed
  images (106 of 106).
- `KNOWN-ISSUES.md`: K15 (short pages leave the lower screen empty), K16
  (visual review made by the agent, Chromium only), K17 (gaps in the 28
  December manifest).
- The visual capture script records the browser and the time of each capture.
- `.dev.vars` (Wrangler's local secrets file) is ignored by Git.

### Changed (final verification)

- `docs/phase-0/email-setup.md` rewritten: exact configuration (API key from
  "API → Keys", double opt-in on, tags need a paid plan, 100 sign-ups a day),
  environment variables, the request sent to Buttondown, a 17-step real-world
  test, and what is and is not verified. The option `BUTTONDOWN_COLLISION=add`
  is now marked "do not use" because it can re-subscribe someone who
  unsubscribed.
- `artifacts/visual-qa/2026-12-28/REVIEW.md` corrected: the second look on
  29 December (all 106 images opened, 24 of them for the first time), the
  browser used for the second capture, and the states that have no screenshot.
- Session log of 28 December: the browser test count of 77 was labelled "final
  code"; it was the count at commit `e1bf77e`. The final count is 84 (see the
  2026-12-29 log for the reconciliation).

## 2026-12-28

Second session (after the product owner's review). Log:
`logs/2026-12-28-session-2-email-deploy-review.md`.

### Added (second session)

- Email subscriptions through our own endpoint, `phase0/functions/api/subscribe.js`,
  which calls Buttondown's API. Decision 0003. The form on every project page is
  enabled, works with and without JavaScript, and shows its own success and
  failure states. Double opt-in stays with Buttondown and cannot be bypassed.
- Status page and inline messages for: check your inbox, already on the list,
  invalid address, not connected yet, too many sign-ups, paused, provider
  failure.
- Bot checks: hidden honeypot field, minimum time on page, same-site posts only.
- Node hosting adapter (`npm run serve:p0`) and a shared static server.
- Test server that runs the real endpoint against a stand-in for Buttondown, so
  browser tests can exercise the whole form without sending email.
- `docs/phase-0/email-setup.md`: account steps, settings, environment variables,
  an 11-step end-to-end test, and decisions that need the account.
- `validate:html:p0` and `check:p0` scripts; CI now validates the restarted
  site's HTML and runs its browser tests.
- Unit tests for the endpoint (22) and browser tests for the form (15). Browser
  tests now run at five widths.
- Visual review: `npm run capture:visual-qa` saves first-screen and whole-page
  screenshots of every page at five sizes plus the email form's states.
  Captures, a manifest and the review record are in
  `artifacts/visual-qa/2026-12-28/` (`REVIEW.md` lists every page, size and
  state inspected and every problem fixed).
- Stress fixture `phase0/tests/fixtures/stress-test.json`: very long name,
  tagline, tags, repository name and address, 14 timeline entries. Built only
  for tests (`GUILD_EXTRA_PROJECT_DIR`), never into the site.
- Browser tests (5) that no separator is left hanging at the end of a line in
  rows that can wrap, at all five sizes. Unit test that the footer year comes
  from the build date.

### Changed (second session)

- Canonical and social URLs follow `SITE_URL`. Without it they are left out of
  the pages. `guild.example` is no longer used anywhere.
- Privacy and subscription notices name Buttondown and describe what is passed
  to it.
- README: browser installation step, new scripts, the `phase0/` layout.
- `CURRENT-STATE.md`: removed garbled leftover lines from the last session.

### Fixed (second session)

- Invalid HTML in the repository panel (`<div>` inside `<span>`). Caught by
  running `html-validate` on the restarted site's output, which had never been
  done.
- Fifteen layout and typography problems found in the visual review, listed
  with their fixes in the session log and in
  `artifacts/visual-qa/2026-12-28/REVIEW.md`. The main ones: sideways
  scrolling on phones from long addresses and tags; "Timeline" split across
  two lines on phones; separators (`·`, `/`) left at the start or end of a
  wrapped line; the timeline's activity row indented by the browser's default
  list padding; release titles repeating the version number; the footer year
  typed into the templates.
- Visual review tooling, fixtures and fixes: commit `e1bf77e`.
- `404.html` in the build output. Without it Cloudflare Pages answers an
  unknown address with the home page and status 200; with it, 404. The Node
  adapter serves the same page.
- The Guild link in the header no longer has a custom accessible name that
  left out its visible text (WCAG 2.5.3, found by adding WCAG 2.1 rules to the
  accessibility test on every page).
- `docs/phase-0/deployment.md`: preview deployment steps for Cloudflare Pages
  and Node, what was checked with Wrangler's local runtime, and what was not.
- ESLint and Prettier ignore the `.wrangler/` folders Wrangler writes locally.
- 404 page, deployment guide, stricter overflow check: commit `b3fa0ee`.
- Creator experiment documents under `docs/phase-0/`: plan, outreach message,
  intake form, permission checklist, onboarding, project page review
  checklist. All blank templates; nobody has been contacted.
- `docs/phase-0/privacy-and-launch-preparation.md`: the ten missing items in
  the notices and nine points for legal review.
- The subscription notice states what Buttondown's privacy policy says about
  network addresses, with a link, instead of marking it unknown.
- Finding recorded as open question Q9: the GitHub repository is public, so
  creator material committed to it is public from the first commit.

- Development log structure under `docs/development/`: README, changelog,
  current state, open questions, known issues, a logs folder and a decisions
  folder. Log: `logs/2026-12-28-project-restart.md`.
- First restart log recording what existed before the restart, what was checked
  and what the checks returned, what is kept, what is rebuilt, and the limits of
  the development environment.
- Decision 0001: restart on a new branch (`restart/phase-0`) and leave the first
  Phase 0 attempt untouched on `main`.
- Logging structure and restart record: commit `2bc3069`.
- Restarted Phase 0 site under `phase0/`: design tokens, base and component
  styles, a page skeleton, a build script that renders each project page from a
  JSON file, and one sample project (Ferroline). Log:
  `logs/2026-12-28-design-system-and-project-page.md`.
- Font files copied into `phase0/assets/fonts` with their SIL OFL licence
  texts.
- Unit tests (24) for data validation, date formatting, HTML escaping and the
  subscribe section, run with Node's built-in test runner.
- Browser tests (14) for rendering at three widths, the timeline's
  creator-versus-GitHub styling, the activity summary, the disabled email form
  and accessibility (axe).
- Decision 0002: dark theme only, data-driven pages, zero new build
  dependencies, sample data policy.
- Design system and first data-driven project page: commit `4e266d5`.
- Four more sample projects (Mossbank, Tideglass, Loam, Persimmon), each
  exercising a different honest state: activity without creator logs, no
  repository, long history but idle, archived creator status with an archived
  repository. Five pages in total. Log:
  `logs/2026-12-28-sample-projects-and-preview-cards.md`.
- Social preview cards: `phase0/scripts/render-og.mjs` renders one 1200×630
  PNG per project from an HTML card, plus `npm run build:og:p0`.
- Unit test that every project has a correctly sized preview card (25 unit
  tests in total).
- CI: two steps that run the restarted site's unit and browser tests.
- Five sample projects and preview cards: commit `a76c021`.
- Privacy notice and email subscription notice pages (`/privacy/`,
  `/subscriptions/`) as marked drafts with undecided facts shown as "to be
  confirmed". Linked from every footer and from the email form. Log:
  `logs/2026-12-28-privacy-and-subscription-notices.md`.
- Build now renders standalone pages from `templates/pages/` through a
  document shell, and refuses a page that has no title entry.
- Privacy and subscription notices: commit `69fea73`.
- Phase 0 documents in `docs/phase-0/`: creator interview questions, measurement
  worksheet, hosting and launch checklist. Log: `logs/2026-12-28-phase-0-documents.md`.

### Changed

- `package.json`: added `build:p0`, `test:unit:p0` and `test:p0` scripts; the
  lint script now also checks `phase0/styles`. The existing `build` and `test`
  scripts still run the first attempt's site.
- `eslint.config.mjs`: `URL` added as a global, browser globals allowed in
  `phase0/tests`, `phase0/dist` ignored.
- Timeline side label now describes only what that timeline contains.
- Language bar uses more distinguishable colours for the second language.
- `README.md` rewritten to describe what is actually in the repository and
  which site is deployed. Closes K3.

### Fixed

- Impossible calendar dates such as 2026-02-30 were accepted by the date
  parser; now rejected. Caught by a unit test.
- Visible space before punctuation in the notices, caused by the code
  formatter reflowing inline phrases; fixed and the prose block protected.
- Dates on the page were printed without the year; now included.
- Timeline text rendered in the narrow marker column on mobile; fixed.

### Known issues recorded

- K1 to K8 listed in `KNOWN-ISSUES.md`, including a subscribe form that posts to
  a placeholder address and four Phase 0 deliverables that were never created.
- K5 (font licence text missing) closed: licence files added under
  `phase0/assets/fonts`.
- K4 (four Phase 0 deliverables missing) closed as a tracking issue: all eight
  deliverables now exist in some form. What is still missing is tracked in
  `CURRENT-STATE.md` and the hosting and launch checklist.
