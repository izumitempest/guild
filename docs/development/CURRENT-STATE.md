# Current state

Last updated: 2026-12-30 (after the GitHub connection check)

Read this first. It says what works, what does not, what is being built and
what is blocked. Details are in the logs.

## Where we are

Phase 0 (validation) was restarted on 2026-12-28. The restarted site exists on
branch `restart/phase-0` under `phase0/`: five sample project pages, a home
page, two notices, a not-found page, five preview cards and an email endpoint.
The final verification asked for by the product owner was done on 2026-12-29
(log: `logs/2026-12-29-final-verification.md`). The implementation is handed
over. **Nothing is deployed, no email has ever been sent from this site, and
nothing has been pushed to GitHub from the development environment.** The work
is handed over as a Git bundle (see "Getting the work" below).

A GitHub connection exists in the development environment since 2026-12-30.
It can read the repository and the account can write to it, but its tools
cannot publish existing Git history, so the branch is still not on GitHub
(log: `logs/2026-12-30-github-connection-check.md`). Pushing the branch from
the bundle is the product owner's step 2 below.

## Actions for the product owner, in order

1. **Decide the repository's visibility before approaching any creator.**
   Recommendation: make it private. Reasons and the other options:
   `docs/phase-0/creator-content-and-repository.md` (Q9).
2. **Publish the branch from the bundle**: import it into a clone of the
   repository and push `restart/phase-0` with a plain `git push` (the exact
   commands are in "Getting the work" and in the log of 2026-12-30). `main` is
   not changed by it.
3. **Create the Buttondown account and connect it**: follow
   `docs/phase-0/email-setup.md`, then run its 17-step test with a real address
   and record the results in a log entry. Until that test has passed, email
   following is "built, not verified".
4. **Deploy the preview** with the steps in `docs/phase-0/deployment.md`, on
   the host's own address. No DNS change is needed for a preview.
5. **Look at the preview yourself**, on your own devices. Every screenshot so
   far was judged by the development agent only (K16).
6. **Answer the open decisions** below: privacy notice items (operator,
   contact address, analytics tool), Q2 (domain), Q3 (sending domain), Q10
   (deployment route).
7. **Only then recruit creators**, with the templates in
   `docs/phase-0/creator-experiment-plan.md`, under the three rules in
   `creator-content-and-repository.md`.

Phase 1 is not started and is not to be started until the product owner says
so.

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
- Checked on the final code (2026-12-29):

  | Check                                            | Result                                                                                                                                   |
  | ------------------------------------------------ | ---------------------------------------------------------------------------------------------------------------------------------------- |
  | `npm run lint`                                   | Passed (ESLint, Stylelint, Prettier)                                                                                                     |
  | `npm run validate:html:p0` (normal build)        | Passed (8 pages)                                                                                                                         |
  | `node --test "phase0/tests/unit/*.test.mjs"`     | 54 passed, 0 failed, 0 skipped                                                                                                           |
  | Browser tests, restarted site                    | 84 passed, 0 failed, 0 skipped, 0 flaky (69 page tests, 15 form tests)                                                                   |
  | Accessibility (axe, WCAG 2.0 and 2.1, A and AA)  | No critical or serious violation                                                                                                         |
  | `npm test` (first attempt, unchanged)            | 49 passed, 0 failed, 0 skipped, 0 flaky                                                                                                  |
  | `npm run validate:html` (first attempt)          | Passed                                                                                                                                   |
  | `npm run build:og:p0`                            | Five cards, identical to the committed files                                                                                             |
  | `npm run check:p0`                               | Passed                                                                                                                                   |
  | Visual review at 1440, 1280, 768, 390 and 360 px | 15 fixes on 28 Dec; all 106 screenshots opened again on 29 Dec, no defect found; a second capture from the final code is pixel-identical |
  | Wrangler local runtime (Cloudflare's)            | Pages, 404, noindex header and endpoint behave as intended (checked 28 Dec)                                                              |

  The visual evidence is in `artifacts/visual-qa/2026-12-28/`: `INVENTORY.md`
  lists every screenshot with its page, size, whether it was opened and at
  what scale; `REVIEW.md` is the written review. The review was made by the
  development agent only, in Chromium only (K16).

- What the final verification changed (2026-12-29): three corrections to how
  the email endpoint reads Buttondown's error answers (a refusal that is not
  about the address is no longer reported as one; Buttondown's daily limit,
  which arrives as HTTP 400, is reported as temporary; posts are accepted
  from the address actually being served as well as `SITE_URL`); the status
  page's year is taken from the day it is served; `email-setup.md` was
  rewritten with the exact configuration and a 17-step test; a guide on real
  creator material and the public repository was added; Wrangler's local
  secrets file is ignored by Git.

- Documents: deployment guide, email setup with an end-to-end test, creator
  experiment plan and templates, privacy preparation list, measurement
  worksheet, interview questions, launch checklist.

On branch `main` (the first attempt, unchanged by decision 0001): builds, 49
browser tests pass. This is what the existing CI deploy job would deploy.

## What does not work, or is not verified

- **Email following has never been run against the real Buttondown account.**
  The account does not exist. No confirmation email has ever been sent (K9).
  Everything known about it comes from Buttondown's published API description
  and from a stand-in; the only real requests made were two with an invalid
  key, both refused.
- **The site is not deployed.** Checked only in Wrangler's local runtime (K10).
- **No real projects.** All five pages use labelled fictional projects. The
  validation exit condition needs real creators and real projects, and the
  build currently refuses non-sample pages (K13).
- **The creator experiment has not started.** Templates are ready; nobody has
  been contacted.
- **The notices are drafts.** Ten items are marked "to be confirmed" and need
  the product owner's decisions and a legal review
  (`docs/phase-0/privacy-and-launch-preparation.md`).
- **Nothing is pushed.** The GitHub tools connected on 2026-12-30 can read the
  repository and could create commits file by file, branches that point at
  commits GitHub already has, and pull requests, but they cannot upload the
  branch's Git history (K6). Rebuilding the commits through the API would
  change their SHAs and was ruled out. The repository on GitHub is public,
  which matters for creator material
  (Q9): a creator's text and screenshots would be public from the first
  commit. Recommendation: make the repository private before any creator is
  approached. Not changed; that is the product owner's decision.
- **Nobody but the development agent has looked at the pages**, and only in
  Chromium (K16).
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

| Blocker                                                          | Blocks                                                    | Needs                                                                                                     |
| ---------------------------------------------------------------- | --------------------------------------------------------- | --------------------------------------------------------------------------------------------------------- |
| No Buttondown account                                            | Any claim that email works; deliverables 3 and 4 verified | Product owner creates the account and stores the API key on the host                                      |
| No Cloudflare account access from here                           | A preview address                                         | Product owner runs the steps in `docs/phase-0/deployment.md`                                              |
| No real creators or projects                                     | The validation itself, and the Phase 0 exit condition     | Product owner recruits creators and gets permission to publish their material                             |
| Build refuses non-sample pages                                   | The first real page                                       | An engineering change, after the privacy notice and email are ready                                       |
| Missing privacy decisions (operator, contact, tool)              | Sharing the site with anyone outside the project          | Product owner provides them; a lawyer reviews                                                             |
| Final domain not decided (Q2)                                    | Canonical and sharing addresses, sitemap, email links     | Product owner decides. A preview can use the host's own address.                                          |
| No way to push Git history from the development environment (K6) | Publishing the branch from here                           | Product owner pushes the branch from the bundle, or provides a credential or tool that can run `git push` |
| Repository on GitHub is public                                   | Committing any real creator material (Q9)                 | Product owner changes the visibility or chooses another option                                            |
| No PostgreSQL, Redis or Docker here (K7)                         | Nothing in Phase 0; will block Phase 1 testing            | Solve before Phase 1                                                                                      |

## Open decisions for the product owner

- Where creator material is stored, given that the repository is public (Q9).
  Recommended: make the repository private now; decide later whether the code
  should be public.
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

`main` is not changed by this. The bundle holds `main` (unchanged, 20
commits) and `restart/phase-0`: the 11 verified commits up to and including
`0d58141`, plus the documentation commits made after it (the logs of 30
December 2026). It is regenerated after every commit and checked with
`git bundle verify`, by fetching it into a clean clone of `main`, and by
cloning from the bundle alone.

To publish the branch to GitHub from a clone that has it (for example after
the fetch above):

```sh
git log --oneline origin/main..restart/phase-0      # what will be published
git push origin restart/phase-0:restart/phase-0     # the branch only; no force
git ls-remote origin refs/heads/main refs/heads/restart/phase-0
```

`main` cannot be changed by a push of another branch's name.

## Environment the work runs in

Python 3.12, Node 24, npm, Playwright for Node, network access to GitHub, npm
and Cloudflare's documentation. No root access, no PostgreSQL, Redis or Docker,
no GitHub write access, no Cloudflare or Buttondown account. The sandbox may be
recycled, so anything that must survive belongs in a commit or in `download/`.
