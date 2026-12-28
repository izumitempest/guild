# Current state

Last updated: 2026-12-28 (end of the second session on the restart branch)

Read this first. It says what works, what does not, what is being built and
what is blocked. Details are in the logs.

## Where we are

Phase 0 (validation) was restarted on 2026-12-28. The restarted site exists on
branch `restart/phase-0` under `phase0/`: five sample project pages, a home
page, two notices, a not-found page, five preview cards and an email endpoint.
The implementation is ready for review. **Nothing is deployed, no email has
ever been sent from this site, and nothing has been pushed to GitHub from the
development environment.** The work is handed over as a Git bundle (see
"Getting the work" below).

| Phase                            | Status                  | Exit condition                                                                     | Met? |
| -------------------------------- | ----------------------- | ---------------------------------------------------------------------------------- | ---- |
| 0. Validation                    | In progress (restarted) | Evidence that real creators value and share their project pages                    | No   |
| 1. Public project foundation     | Not started             | A developer can register, create, publish and share a working public page          | No   |
| 2. GitHub and automated activity | Not started             | Connected public repositories provide automated activity without manual publishing | No   |
| 3. Social interaction            | Not started             | Visitors can become ongoing participants                                           | No   |
| 4. Analytics and retention       | Not started             | Creators can see the interest their projects generate and have reasons to return   | No   |
| 5. Conditional expansion         | Not planned             | Depends on evidence                                                                | n/a  |

## What works today

On branch `restart/phase-0`, under `phase0/`, run locally (not deployed):

- Five sample project pages, a home page, a privacy notice, an email
  subscription notice and a not-found page, built from data by
  `npm run build:p0`. Every page is labelled as a sample or as pre-launch and
  is kept out of search engines.
- Five social preview cards (1200×630). `npm run build:og:p0`.
- An email form on every project page that works with and without JavaScript.
  It posts to our own endpoint, which calls Buttondown's API. Buttondown's
  mandatory double opt-in cannot be bypassed. Each outcome (check your inbox,
  already on the list, not connected yet, too many sign-ups, paused, failure)
  has its own honest message.
- A Node adapter that serves the pages and the endpoint in one process
  (`npm run serve:p0`). The same endpoint file runs as a Cloudflare Pages
  Function.
- Checked on the final code of this session (2026-12-28):

  | Check                                            | Result                                                                             |
  | ------------------------------------------------ | ---------------------------------------------------------------------------------- |
  | `npm run lint`                                   | Passed                                                                             |
  | `npm run validate:html:p0` (normal build)        | Passed                                                                             |
  | `node --test "phase0/tests/unit/*.test.mjs"`     | 47 passed, 0 failed, 0 skipped                                                     |
  | Browser tests, restarted site                    | 84 passed, 0 failed, 0 skipped                                                     |
  | Accessibility (axe, WCAG 2.0 and 2.1, A and AA)  | No critical or serious violation                                                   |
  | `npm test` (first attempt, unchanged)            | 49 passed, 0 failed, 0 skipped                                                     |
  | `npm run validate:html` (first attempt)          | Passed                                                                             |
  | Preview cards regenerated                        | Identical to the committed files                                                   |
  | Visual review at 1440, 1280, 768, 390 and 360 px | Passed after 15 fixes; record and screenshots in `artifacts/visual-qa/2026-12-28/` |
  | Wrangler local runtime (Cloudflare's)            | Pages, 404, noindex header and endpoint behave as intended                         |

- Documents: deployment guide, email setup with an end-to-end test, creator
  experiment plan and templates, privacy preparation list, measurement
  worksheet, interview questions, launch checklist.

On branch `main` (the first attempt, unchanged by decision 0001): builds, 49
browser tests pass. This is what the existing CI deploy job would deploy.

## What does not work, or is not verified

- **Email following has never been run against the real Buttondown account.**
  The account does not exist. No confirmation email has ever been sent (K9).
- **The site is not deployed.** Checked only in Wrangler's local runtime (K10).
- **No real projects.** All five pages use labelled fictional projects. The
  validation exit condition needs real creators and real projects, and the
  build currently refuses non-sample pages (K13).
- **The creator experiment has not started.** Templates are ready; nobody has
  been contacted.
- **The notices are drafts.** Ten items are marked "to be confirmed" and need
  the product owner's decisions and a legal review
  (`docs/phase-0/privacy-and-launch-preparation.md`).
- **Nothing is pushed.** No GitHub credentials in the development environment
  (K6). The repository on GitHub is public, which matters for creator material
  (Q9).
- **The form has no CAPTCHA** (K12).

## Phase 0 deliverables (spec §30.2)

| #   | Deliverable                                  | Status                                                                                  |
| --- | -------------------------------------------- | --------------------------------------------------------------------------------------- |
| 1   | Five production-quality static project pages | Built with sample content; design reviewed at five sizes. Real projects still needed.   |
| 2   | Five social preview cards                    | Built for the five sample projects                                                      |
| 3   | Working email subscription form              | Built and tested against a stand-in. Not yet run against the real account.              |
| 4   | Real double opt-in confirmation              | Built on Buttondown's mandatory double opt-in. Not yet verified with a real email (K9). |
| 5   | Privacy and subscription notices             | Written as marked drafts. Ten items still "to be confirmed"; legal review not done.     |
| 6   | Creator interviews                           | Questions written. No interview has taken place.                                        |
| 7   | Measurement worksheet                        | Written. Needs the analytics tool (Q6) to be filled in.                                 |
| 8   | Hosting and launch checklist                 | Written and current. Every box is unticked.                                             |

## What is being built now

Nothing in progress. The next work is on the product owner's side: provide the
Buttondown account, deploy the preview, decide the open items, then start the
creator experiment. Engineering work that is ready to start once asked for:
accepting real (non-sample) pages in the build, and the GitHub-connected Pages
route.

## Blockers

| Blocker                                              | Blocks                                                    | Needs                                                                         |
| ---------------------------------------------------- | --------------------------------------------------------- | ----------------------------------------------------------------------------- |
| No Buttondown account                                | Any claim that email works; deliverables 3 and 4 verified | Product owner creates the account and stores the API key on the host          |
| No Cloudflare account access from here               | A preview address                                         | Product owner runs the steps in `docs/phase-0/deployment.md`                  |
| No real creators or projects                         | The validation itself, and the Phase 0 exit condition     | Product owner recruits creators and gets permission to publish their material |
| Build refuses non-sample pages                       | The first real page                                       | An engineering change, after the privacy notice and email are ready           |
| Missing privacy decisions (operator, contact, tool)  | Sharing the site with anyone outside the project          | Product owner provides them; a lawyer reviews                                 |
| Final domain not decided (Q2)                        | Canonical and sharing addresses, sitemap, email links     | Product owner decides. A preview can use the host's own address.              |
| No GitHub credentials in the development environment | Pushing the branch from here (K6)                         | Product owner imports the bundle or provides access                           |
| No PostgreSQL, Redis or Docker here (K7)             | Nothing in Phase 0; will block Phase 1 testing            | Solve before Phase 1                                                          |

## Open decisions for the product owner

- Where creator material is stored, given that the repository is public (Q9).
- How the site is deployed for the launch (Q10).
- Whether email needs a custom sending domain (Q3).
- Which analytics tool to use (Q6).
- Whether the visitor's network address is passed to Buttondown (Q7).
- What happens when one address follows a second project (Q8).
- How to retire the first attempt's `src/`, `scripts/`, `tests/` (decision 0001).
- Whether the restart keeps the dark theme only (decision 0002).

## Getting the work

The Git bundle `download/guild-restart-phase-0.bundle` (outside the repository)
holds the complete history of both branches. Into an existing clone of the
repository:

```sh
git fetch /path/to/guild-restart-phase-0.bundle \
  'refs/heads/restart/phase-0:refs/heads/restart/phase-0'
git checkout restart/phase-0
```

`main` is not changed by this. The bundle was checked by fetching it into a
clean clone of `main` and by cloning from it alone.

## Environment the work runs in

Python 3.12, Node 24, npm, Playwright for Node, network access to GitHub, npm
and Cloudflare's documentation. No root access, no PostgreSQL, Redis or Docker,
no GitHub write access, no Cloudflare or Buttondown account. The sandbox may be
recycled, so anything that must survive belongs in a commit or in `download/`.
