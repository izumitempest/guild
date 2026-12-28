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

## Visual review

Commit: `e1bf77e`.

### Method

- `npm run build:p0`, then `node phase0/scripts/capture-visual-qa.mjs --date
2026-12-28`. The script serves the built site with the test server (real
  pages, real endpoint, Buttondown stand-in), opens each page in headless
  Chromium at 1440×900, 1280×800, 768×1024, 390×844 and 360×800, waits for the
  fonts, and saves a first-screen and a whole-page screenshot for each. It also
  saves six screenshots of the email form's states.
- The stress fixture (`phase0/tests/fixtures/stress-test.json`) is built only
  for tests. I captured it separately: `npm run build:p0:test`, then the same
  script with `--only /projects/stress-test/`.
- I opened the screenshots as contact sheets (several viewports in one image),
  then opened the places I changed again as element screenshots and as crops
  from the stored captures.
- `artifacts/visual-qa/2026-12-28/` holds the final captures (96 PNG files and
  `manifest.json`, 8.3 MB), and `REVIEW.md` records every page, viewport and
  state inspected, every problem and fix, and the limits of the review.

### Problems found and fixed

Found in the first capture:

1. Sideways scrolling on phones from a long unbroken address and a long tag
   (fixture). Fix: `overflow-wrap: anywhere` on the body.
2. "Timeline" split into "Timeli" and "ne" on phones. Fix: section heading and
   note stack under 720 px; the heading no longer shrinks.
3. A "/" left at the start of a line in the facts above a project name on
   phones. Fix: facts stacked and separators hidden under 560 px.
4. Sample banner too tall. Shorter text.
5. On the home page list, "sample page" read as part of the description on
   phones. It is now a caption above the name.
6. Release titles repeated the version number. Sample releases now have
   descriptive titles.
7. No colour for a fifth repository language. Added.
8. "Follow by email" heading with a very long project name. Says "Follow this
   project by email" when the name is longer than 24 characters.
9. The address in the success message was not set apart. Now bold.
10. The status page without JavaScript had no Guild mark. Added.

Found when I opened the second capture:

11. The activity entry's line "23 commits · 2 contributors · over 7 days" left
    a "·" at the end of a line on phones (Ferroline, Loam, Mossbank, fixture).
    Fix: no separators; each count stays on one line, so a wrap falls between
    counts.
12. The same line had the browser's default 40 px list indentation, and
    fixing 11 brought back default bullets. Fix: plain row, aligned with the
    title, no bullets. Still a list for screen readers.
13. On the notices, "Email subscription notice /" was left at the end of a line
    at 360 px. Fix: type and draft note on separate lines under 720 px, slash
    hidden.
14. The home list could show the same fault. Slash hidden under 720 px.
15. The footer year was typed into the templates. The build fills it in from
    the build date; a unit test checks it.

Problems 11 to 14 are covered by a new browser test that runs at all five
sizes. Problem 15 by a unit test.

### Mistakes during the fixes

- Renaming a style class for problem 13, I renamed the rule that styles the
  "This is a draft" box instead of my new rule, which removed its border and
  background. An existing browser test failed and a computed-style check in the
  browser confirmed it. Restored and gave the new line its own class.
- After the fix for problem 12 I cropped screenshots from before the new
  capture, so the crop showed the old state. Captured again and re-checked.

### Commands run and results (after the visual review fixes, commit `e1bf77e`)

| Command                                                                                  | Result                                                                                                                                                                                                                                                                   |
| ---------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `npm run lint`                                                                           | Passed                                                                                                                                                                                                                                                                   |
| `npm run build:p0` then `npm run validate:html:p0`                                       | Passed (8 pages)                                                                                                                                                                                                                                                         |
| `node --test "phase0/tests/unit/*.test.mjs"`                                             | **47 passed**, 0 failed, 0 skipped                                                                                                                                                                                                                                       |
| `npm run build:p0:test` then `npx playwright test --config phase0/playwright.config.mjs` | **77 passed**, 0 failed, 0 skipped (45 render tests at five widths, 5 separator tests, 15 form tests, 12 others). This was the count at commit `e1bf77e`, not the final one; the not-found page and its tests came after (see "Final regression" and the 2026-12-29 log) |
| `node phase0/scripts/capture-visual-qa.mjs --date 2026-12-28`                            | 46 captures; no page wider than the viewport, no console error, no failed request                                                                                                                                                                                        |
| Same with `--only /projects/stress-test/`                                                | 5 captures; same result                                                                                                                                                                                                                                                  |
| Accessibility (axe, WCAG 2.0/2.1 A and AA, in the browser tests)                         | No critical or serious violation on any page                                                                                                                                                                                                                             |

`html-validate` on a build that includes the stress fixture reports one error:
the fixture's `<title>` is longer than 70 characters. That is deliberate (the
fixture has an extremely long name), so validation runs on the normal build.

Viewports inspected: 1440×900, 1280×800, 768×1024, 390×844, 360×800. Pages
inspected: home, Ferroline, Loam, Mossbank, Persimmon, Tideglass, privacy
notice, subscription notice, stress fixture; form states: empty, success,
already subscribed, rate limited, provider failure (desktop and phone), status
page without JavaScript. Screenshots: `artifacts/visual-qa/2026-12-28/`.
Record: `artifacts/visual-qa/2026-12-28/REVIEW.md`.

### Limits

Headless Chromium only; dark theme only; the form's states come from a stand-in
for Buttondown, not from Buttondown; whole-page images were inspected at reduced
size after palette reduction; whole pages at 360 px were covered by the
automated overflow and accessibility checks but not opened as images.

## Deployment preparation

No Cloudflare credentials exist in this environment, so nothing was deployed.
Wrangler 4.177.0 was installed in a temporary folder outside the repository to
check as much of the deployment as possible without an account.

### What was checked

- `wrangler pages functions build`, run from `phase0/`: the email endpoint
  compiles as a Pages Function. Cloudflare's documentation says Wrangler
  uploads a `functions` folder that exists where the command is run, which is
  why the deploy steps run from `phase0/`.
- `wrangler pages dev dist`, run from `phase0/`: the built site and the
  endpoint running in Cloudflare's local runtime.

| Request                                | Result                                                                  |
| -------------------------------------- | ----------------------------------------------------------------------- |
| `GET /` and `GET /projects/ferroline/` | 200, `X-Robots-Tag: noindex, nofollow`                                  |
| `GET /nope/` (first run)               | **200** (wrong: Pages serves the home page when there is no `404.html`) |
| `GET /nope/` (after the fix)           | 404 with the Guild page                                                 |
| `POST /api/subscribe` without a key    | 503 `not_configured`                                                    |
| `GET /api/subscribe`                   | 405                                                                     |
| Stylesheet, font file, preview card    | 200 with the right content type                                         |

### Problem found and fixed

An unknown address returned the home page with status 200. The build now
writes `404.html` (a real page in the site's design, with a link back), and
the Node adapter serves the same file. Unit and browser tests cover it.

### Problem found by the new 404 test, and fixed

The new page was the first to be checked with axe's WCAG 2.1 rules. It
reported a serious violation that exists on every page: the Guild link in the
header had an accessible name ("Guild, all projects") that did not contain its
visible text ("Guild project history, made public"), which breaks the rule
that a control's name must include the words shown (WCAG 2.5.3). The custom
name was removed. The accessibility test on every page now includes the WCAG
2.1 rules, and all pages pass.

### Wrangler's temporary files

Running Wrangler locally creates `.wrangler/` folders inside the repository.
They are ignored by Git but made ESLint and Prettier fail. Both now ignore
them.

### Commands run

```sh
cd /tmp/wrangler-check && npm init -y && npm i wrangler@4
cd phase0 && wrangler pages functions build --outfile /tmp/wrangler-check/fn-bundle.js
cd phase0 && wrangler pages dev dist --port 8791 --ip 127.0.0.1
curl … (requests in the table above)
```

### Not verified

Everything that needs the account: `wrangler login`, the upload, the real
address, settings reaching the deployed function, the real Buttondown API being
called from Cloudflare, dashboard logs. Also not prepared: the
GitHub-connected Pages route, because the functions folder is under `phase0/`
and I could not confirm how the project's root directory setting interacts
with that. Written up in `docs/phase-0/deployment.md`.

Commit for the work above: `b3fa0ee`.

## GitHub

### Access check

| Check                              | Result                                                             |
| ---------------------------------- | ------------------------------------------------------------------ |
| Remote                             | `https://github.com/izumitempest/guild`                            |
| `gh` command                       | Not installed                                                      |
| Credential helper, SSH key, token  | None in this environment                                           |
| Unauthenticated read of the remote | Works (the repository is public): one branch, `main`, at `4eddae5` |
| Authenticated push                 | Not possible. One attempt was made to read, none to write.         |

`main` was not touched. No push was attempted.

### Finding: the repository is public

The remote can be read without logging in. That matters for the creator
experiment: a creator's data file and screenshots would be public from the
first commit and would stay in the history after a removal. Recorded in
`docs/phase-0/creator-experiment-plan.md` and as open question Q9.

### Hand-over by Git bundle

`download/guild-restart-phase-0.bundle` (outside the repository, 8.9 MB) holds
the complete history of `main` (`4eddae5`) and `restart/phase-0`.

| Check                              | Result                                                    |
| ---------------------------------- | --------------------------------------------------------- |
| `git bundle verify`                | "records a complete history"                              |
| `git bundle list-heads`            | Both branches, tips as above                              |
| Fetch into a fresh clone of `main` | `restart/phase-0` at the branch tip; `main` unchanged     |
| Fresh clone from the bundle alone  | Same tip; 225 tracked files, the same as the local branch |

The bundle was made before the last commits of this session and is remade at
the end (see "Final regression" below for the final tip).

## Creator experiment preparation

Documents under `docs/phase-0/`, all blank templates. Nobody has been
contacted and no creator information, quotation or permission exists.

| Document                           | For                                                                          |
| ---------------------------------- | ---------------------------------------------------------------------------- |
| `creator-experiment-plan.md`       | The order of steps, the rules, the candidates table, what must be done first |
| `creator-outreach-message.md`      | The message to send, and what must be in it                                  |
| `creator-intake-form.md`           | What the creator fills in; maps to the page's data                           |
| `creator-permission-checklist.md`  | Permission per item, with date and channel                                   |
| `creator-onboarding.md`            | What happens from "yes" to "live", and how to leave                          |
| `project-page-review-checklist.md` | Checks before a real page is shown or published                              |
| `creator-interview-questions.md`   | Existing. Added the recording and quoting questions.                         |
| `measurement-worksheet.md`         | Existing. Email numbers now come from Buttondown's subscriber list.          |

Also recorded there: the build only builds sample pages, so a real page needs
a change to the build before the experiment can start.

## Privacy and launch preparation

`docs/phase-0/privacy-and-launch-preparation.md` reviews both notices and
lists ten missing items, each marked "to be confirmed" in the notice itself,
with who provides it. Nothing was filled in: the operator's identity, contact
address, domain, company details and legal commitments are the product
owner's to provide.

One item was resolved from a public source: Buttondown's privacy policy (last
updated 1 April 2026) says it collects IP addresses mainly for security,
operation and its own reporting, and keeps personal information only as long
as those purposes need, without a fixed period. The subscription notice now
says so, with a link to the policy, instead of saying it is unknown.

The document also lists nine points for a lawyer, and adds one point that the
notices do not yet cover: real creator pages will show a person's name, link
and biography, which the privacy notice must mention before the first real
page goes up.

## Final regression

Run against the last code of the session, after every change above.

| Check                                                                                    | Result                                                         |
| ---------------------------------------------------------------------------------------- | -------------------------------------------------------------- |
| `npm run lint`                                                                           | Passed                                                         |
| `npm run build:p0` then `npm run validate:html:p0`                                       | Passed                                                         |
| `node --test "phase0/tests/unit/*.test.mjs"`                                             | **47 passed**, 0 failed, 0 skipped                             |
| `npm run build:p0:test` then `npx playwright test --config phase0/playwright.config.mjs` | **84 passed**, 0 failed, 0 skipped                             |
| `npm test` (first attempt)                                                               | **49 passed**, 0 failed, 0 skipped                             |
| `npm run validate:html` (first attempt)                                                  | Passed                                                         |
| `npm run build:og:p0`                                                                    | Five cards, identical to the committed files                   |
| `npm run capture:visual-qa`                                                              | 50 page captures, no overflow, console error or failed request |
| Accessibility (axe, WCAG 2.0 and 2.1 A and AA, every page)                               | No critical or serious violation                               |

Nothing was skipped. The 84 browser tests for the restarted site break down
as: 50 render tests (10 pages at five sizes: home, six projects including the
test fixture, two notices, the not-found page), 5 separator tests, 15 email
form tests and 14 others (including the not-found page and a test that the
overflow measurement itself still works). Documents written after the
regression changed no code.

### Still not verified at the end of the session

Everything that needs an account or a person: email delivery through
Buttondown, deployment to Cloudflare, a push to GitHub, real creators, legal
review.
