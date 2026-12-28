# 2026-12-29 — Final verification and handover

## Task

The product owner reviewed the second Phase 0 report and asked for one final
verification and handover task before accepting the implementation:

1. Resolve the discrepancy between the browser-test counts 77 and 84; run the
   final suite against the current branch; record exact commands and results;
   update every document with the old counts.
2. Verify that the screenshots referenced in the visual review exist; give an
   accurate inventory with page names, viewport sizes and review status.
3. Distinguish screenshots personally opened from layouts checked only by
   automated assertions.
4. Review the Buttondown integration: exact configuration, environment
   variables, endpoint settings and the real-world test procedure. Do not claim
   it works until it has passed against a real account.
5. Review the public-repository risk around creator-provided content and
   recommend the safest handling before creators are recruited. Change no
   visibility and move no data.
6. Check the Git bundle: branch name, latest commit, number of commits,
   working-tree status, import into a clean clone.
7. Update the status documents and logs.

Constraints: no Phase 1 work, no new features, no redesign, no change to the
repository's visibility, nothing pushed.

## 1. The two browser-test counts

Method: a temporary worktree at each earlier commit, a test build, and
Playwright's list mode, which counts tests without running them:

```
git worktree add <temporary folder under /tmp> <commit>      # one per commit
npm run build:p0:test                                        # in that folder
npx playwright test --config phase0/playwright.config.mjs --list
git worktree remove <temporary folder>                       # afterwards; `git worktree list` shows only the main checkout
```

| Commit    | Browser tests listed | What the commit added                                                            |
| --------- | -------------------- | -------------------------------------------------------------------------------- |
| `7626630` | 67                   | state at the end of the email work                                               |
| `e1bf77e` | 77                   | visual review at five sizes and its fixes                                        |
| `b3fa0ee` | 84                   | not-found page: 1 page test, 5 render tests, 1 check of the overflow measurement |
| `8b80c92` | 84                   | re-capture of the subscription notice (no test change)                           |

So 77 was the count at `e1bf77e`, after the visual review and before the
not-found page. The log of 28 December labelled it "final code" in its visual
review section; that label was wrong and has been corrected. The final count
on the branch is 84.

Unit tests went the same way: 46 after the email fixes, 47 at the end of
28 December, 54 after this session's additions.

## 2. Final test suite on the current branch

Run from the repository root on branch `restart/phase-0`, after every code
change of this session.

| Step                    | Command                                                                                                       | Result                                                                                                                                         |
| ----------------------- | ------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------- |
| Lint                    | `npm run lint`                                                                                                | Passed. On the first run of the final pass Prettier flagged only the new `recheck-2026-12-29.json` (indentation); formatted and re-run: passed |
| Build                   | `npm run build:p0`                                                                                            | `Built 8 page(s) into dist/ (5 sample projects)`                                                                                               |
| HTML                    | `npm run validate:html:p0`                                                                                    | Passed, exit 0                                                                                                                                 |
| Unit                    | `npm run test:unit:p0` (`node --test "phase0/tests/unit/*.test.mjs"`)                                         | 54 passed, 0 failed, 0 skipped (`build.test.mjs` 25, `subscribe.test.mjs` 29)                                                                  |
| Browser, restarted site | `npm run build:p0:test` then `npx playwright test --config phase0/playwright.config.mjs --reporter=list,json` | 84 passed, 0 failed, 0 skipped, 0 flaky (29 s). `page.spec.js` 69, `subscribe.spec.js` 15                                                      |
| First attempt           | `npm test` (`npm run build` + `playwright test`)                                                              | 49 passed, 0 failed, 0 skipped, 0 flaky (16 s)                                                                                                 |
| First attempt HTML      | `npm run validate:html`                                                                                       | Passed, exit 0                                                                                                                                 |
| Preview cards           | `npm run build:og:p0`                                                                                         | Five cards rendered; `git status` shows no change, so they are identical to the committed files                                                |
| Everything together     | `npm run check:p0`                                                                                            | Exit 0 (build, HTML, 54 unit, 84 browser)                                                                                                      |

Accessibility (axe, WCAG 2.0 and 2.1 A and AA) runs inside the 84 browser
tests on every page: no critical or serious violation.

### The browser suite failed on its first run

The first run of the browser suite in this session ended with exit code 1:
**0 passed, 70 failed, 14 did not run**. Every failure had the same cause:

```
browserType.launch: Executable doesn't exist at
…/.cache/ms-playwright/chromium_headless_shell-1259/chrome-linux/headless_shell
```

The installed `@playwright/test` 1.66.0 needs Chromium build 1259; the browser
cache on this machine held only build 1200. Nothing in the project had
changed. Fix: the step the README already documents, `npx playwright install
chromium`, which downloaded Chrome Headless Shell 160.0.8195.19 (build 1259,
131 MB). The re-run gave 84 passed. This is recorded because a suite that
fails for an environmental reason must not be mistaken for a code failure or
quietly left out.

## 3. Screenshots: existence, inventory, second look

The folder `artifacts/visual-qa/2026-12-28/` holds 106 PNG files: 50 first
screens (10 pages at five sizes), 50 whole pages and 6 pictures of the email
form's states, plus `manifest.json` (56 entries) and `REVIEW.md`. Every file
named in the manifest exists, and no PNG in the folder is missing from the
manifest (checked by a script).

What had been opened as an image on 28 December, according to that day's
record: 82 files. Not opened then: the whole pages at 1280 and 360 of the nine
pages, every whole page of the not-found page, and its first screen at 1280
(24 files). These had only the automated checks (overflow, console errors,
failed requests, axe) until this session.

Second look on 29 December. I opened **all 106 files**, most of them on
contact sheets built by a helper script outside the repository (several images
side by side, each reduced by a stated factor):

| Kind of picture                   | Copy opened at                                 |
| --------------------------------- | ---------------------------------------------- |
| First screens at 1440 and 1280    | 67 % of the original                           |
| First screens at 768, 390 and 360 | 100 %                                          |
| Whole pages at 1440 and 1280      | 55 %                                           |
| Whole pages at 768                | 50 %                                           |
| Whole pages at 390 and 360        | 100 %, cut into strips and placed side by side |
| Form states and the status page   | 100 %                                          |

Result: no layout defect on any file. The 24 files opened for the first time
show nothing new: at 1280 the layout is the one at 1440 with narrower margins;
at 360 the long names, addresses and tags of the stress fixture wrap inside the
column. One observation, not changed: on short pages the footer follows the
content and the screen below it stays empty; the not-found page and the status
page behave the same way (K15).

Mistake made during this pass: the helper script's default for the 360
whole pages was a 50 % copy, which is too small to read. I noticed it from the
sheet widths, corrected the notes, rebuilt those sheets at 100 % and opened
all ten again. The notes of the first, 50 % look were kept and marked as
superseded.

The per-file record is `artifacts/visual-qa/2026-12-28/INVENTORY.md`. It also
lists the form states that were never captured as a picture (the browser's own
message for a malformed address, an address Buttondown refuses, a form posted
too quickly, a page without a project, email not connected, email paused, a
post from another site) and the sizes at which the form states and the status
page were not captured. Those states are covered by automated tests only.

### Second capture from the final code

To show that the committed pictures are what the final code renders, every
view was captured again, outside the repository, and compared file by file:

```
npm run build:p0
GUILD_EXTRA_PROJECT_DIR=tests/fixtures node phase0/scripts/capture-visual-qa.mjs --date recheck-2026-12-29
npm run build:p0:test
GUILD_EXTRA_PROJECT_DIR=tests/fixtures node phase0/scripts/capture-visual-qa.mjs --date recheck-2026-12-29 --only /projects/stress-test/
# copy the folder out of the repository, delete it there, reduce the 40 large files
# with the same 256-colour step used for the committed files, compare as RGB pixels
npm run build:p0
```

Result (`recheck-2026-12-29.json` in the folder, and
`15-pixel-comparison-final.json` in the evidence files of this session):

- 106 of 106 images pixel-identical to the committed files.
- All 50 page heights equal to the heights in the committed manifest.
- 0 pages wider than the viewport, 0 console errors, 0 failed requests.
- Browser: Chromium 160.0.8195.19. The manifest of 28 December did not record
  a browser (K17).

A correction to an earlier statement of mine: before this comparison I had
noted that all images matched, but the only saved comparison had been made
before the palette reduction (66 identical, the 40 reduced files different, as
expected) and proved nothing about the reduced files. The comparison was
therefore redone properly and the result above is the one that counts.

The capture script now records the browser and the time with every capture.
While adding that I placed the two new variables inside `main()` but used them
in another function; ESLint reported six undefined names and the first capture
stopped before writing its manifest. Fixed by passing them as an argument.

## 4. Buttondown integration review

Sources: Buttondown's machine-readable API description
(`https://docs.buttondown.com/openapi.json`, fetched with `curl` because the
web-fetch tool timed out) and their documentation pages on authentication,
subscribers, errors and the sign-up firewall, all read on 29 December 2026.

Confirmed as implemented: server `https://api.buttondown.com/v1`, route
`POST /subscribers`, header `Authorization: Token <key>`, fields
`email_address`, `metadata`, `tags`, `referrer_url`, `utm_*`, `ip_address`;
a new subscriber is "unactivated" until the confirmation link is clicked
(double opt-in is on by default and cannot be bypassed); `POST /subscribers`
is limited to 100 sign-ups a day; tags need a paid plan.

Three corrections made to `phase0/functions/api/subscribe.js`:

1. **A refusal that is not about the address.** Buttondown can refuse a
   sign-up with codes such as `ip_address_spammy` (their firewall),
   `email_blocked`, `subscriber_suppressed`, `tag_invalid` or
   `metadata_invalid`, as HTTP 400 or 422. The endpoint reported every 400
   and 422 as "That address does not look right". Now only Buttondown's own
   address codes (`email_invalid`, `email_empty`, or a validation error whose
   `loc` names `email_address`) are reported that way; everything else is "We
   could not sign you up", with Buttondown's code in the log.
2. **The daily limit.** Their documentation says exceeding the 100 sign-ups a
   day comes back as HTTP 400 whose body points to `/v1/imports`, not as 429.
   The endpoint now reports that as "Too many sign-ups right now".
3. **Same-site rule.** Posts were accepted only from the origin named in
   `SITE_URL`. If `SITE_URL` named an address not yet pointing at the site,
   every visitor would have been refused. Posts are now accepted from the
   address being served as well as from `SITE_URL`.

Also: the year in the status page's footer was typed in as 2026; it now comes
from the day the page is served, with a unit test using a fixed clock.

Tests added (`phase0/tests/unit/subscribe.test.mjs`, now 29): refusals not
blamed on the address (seven cases), the code in the log, the daily limit as
HTTP 400, the three origin cases, the status page's year. The documented
shape of a 422 validation error (`{"detail":[{"type","loc":[…],"msg"}]}`) was
used; my first version of the test expected a different shape and was
corrected from the documentation.

Real requests made: two, both with a deliberately invalid key, because no
account exists.

- `GET /v1/accounts/me` → HTTP 401, `{"code":"authentication_invalid", …}`.
  This is the key check in the setup guide.
- A form post through the Node adapter (`npm run serve:p0`) with the invalid
  key → the visitor received HTTP 502 and "We could not sign you up"; the log
  read `subscribe: Buttondown rejected the request (HTTP 401, code
authentication_invalid). Check BUTTONDOWN_API_KEY.` No address, no key.

`docs/phase-0/email-setup.md` was rewritten around this: the account settings
(API key created under "API → Keys", double opt-in left on, tags only on a
plan that includes them), the environment variables (`BUTTONDOWN_API_KEY`
required; `SITE_URL` recommended; `BUTTONDOWN_TAGS`, `BUTTONDOWN_FORWARD_IP`,
`BUTTONDOWN_COLLISION` optional), the request the endpoint sends, how each
Buttondown answer is shown to the visitor, and a 17-step test to run with a
real address and record in a log entry. `BUTTONDOWN_COLLISION=add` is now
marked "do not use": with `add`, Buttondown subscribes a person who had
unsubscribed as a regular subscriber unless the request also sends
`type: "unactivated"`, which our endpoint does not send (Q8).

Not verified, because there is no account: that a confirmation email is sent
and arrives, what the confirmation click opens, subscriber states and tags in
the dashboard, unsubscribing, one address following several projects, the
daily limit, the firewall's behaviour, the three corrections above against
the real service. **Email following is built and tested against a stand-in;
it is not shown to work.**

## 5. Real creator material and the public repository

Facts, checked on 29 December 2026:

- `git ls-remote https://github.com/izumitempest/guild` succeeds with no
  credentials: the repository can be read by anyone. (The GitHub REST API
  answered 403, rate limit exceeded for this environment's address, so it
  could not be used; plain `git` over HTTPS could.)
- The repository publishes the product specification, the development logs,
  the first attempt and the restarted site.
- The 20 commits on `main` carry a personal name and a personal email
  address. The 10 on the restart branch use a project-only identity.
- Tracked files and every commit on both branches were searched for common
  key and token patterns: no matches. This is not a guarantee.
- A project page is built from a data file and screenshots kept in the
  repository, so a creator's material would be public from its first commit
  and would remain in the history after removal.

Recommendation, written up with two other options and their costs in
`docs/phase-0/creator-content-and-repository.md`: **make the repository
private before any creator is approached.** Three rules apply whatever is
decided: permission records and correspondence are never committed; a
creator's page is published only after the creator approved the draft in
writing; creators are told that anyone with the page's address can read it.

Changed in the repository: only `.gitignore`, which now ignores `.dev.vars`
(Wrangler's local secrets file) so a key stored for local testing cannot be
committed by accident. No visibility was changed, nothing was moved, nobody
was contacted, no creator information was invented.

## 6. Mistakes made in this session

All caught before the commit; none reached a test result that was reported.

- Browser suite: environmental failure on the first run (see section 2).
- Capture script: variables defined in the wrong scope (see section 3).
- Endpoint: a bulk rename in a text edit turned the module's `respond`
  function into a call to itself; noticed by reading the diff, fixed before
  running the tests.
- New unit tests assumed a test helper returns log lines; it does not, so a
  local helper was written for the new tests.
- A 422 error shape assumed instead of read from the documentation; corrected.
- Pixel comparison claimed without a saved result; redone (section 3).
- 360 whole pages first viewed at 50 %; redone at 100 % (section 3).
- The web-fetch tool timed out on Buttondown's documentation and the GitHub
  API was rate-limited; `curl` and `git` were used instead.

## 7. Git bundle

Commands run after the commit of this session:

```
git bundle create ../download/guild-restart-phase-0.bundle --all
git bundle verify ../download/guild-restart-phase-0.bundle
git bundle list-heads ../download/guild-restart-phase-0.bundle
git status --porcelain            # empty: clean working tree
# import into a clean clone of main, and a clone from the bundle alone
git clone https://github.com/izumitempest/guild /tmp/guild-clean && cd /tmp/guild-clean
git fetch /path/to/guild-restart-phase-0.bundle 'refs/heads/restart/phase-0:refs/heads/restart/phase-0'
git clone /path/to/guild-restart-phase-0.bundle /tmp/guild-from-bundle
```

Known at commit time: branch `restart/phase-0`; 11 commits beyond `main`
(`main` unchanged at 20 commits); working tree clean after the commit. The
result of the import checks on the final bundle is stated in the handover
message, because the bundle is made from the commit that contains this log.

## 8. Still not working or not verified

- Email following against a real Buttondown account (K9). No account exists.
- Deployment (K10). Nothing is deployed.
- A push to GitHub (K6). Nothing has been pushed.
- Real creators and real projects (K13). None exist; nobody was contacted.
- The notices are drafts; ten items need decisions and a legal review.
- Visual review: made by the development agent only, in Chromium only (K16).
- The form has no CAPTCHA (K12).

## 9. Next actions, for the product owner

Listed in order in `CURRENT-STATE.md` under "Actions for the product owner".
