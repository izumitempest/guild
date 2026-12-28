# Current state

Last updated: 2026-12-28 (after Phase 0 tasks 1 to 4 on the restart branch)

Read this first. It says what works, what does not, what is being built and what
is blocked. Details are in the logs.

## Where we are

Phase 0 (validation) was restarted on 2026-12-28. The restarted site exists on
branch `restart/phase-0` with five sample project pages and five preview cards.
Nothing is deployed. Nothing has been pushed to GitHub from the development
environment.

| Phase                            | Status                  | Exit condition                                                                     | Met? |
| -------------------------------- | ----------------------- | ---------------------------------------------------------------------------------- | ---- |
| 0. Validation                    | In progress (restarted) | Evidence that real creators value and share their project pages                    | No   |
| 1. Public project foundation     | Not started             | A developer can register, create, publish and share a working public page          | No   |
| 2. GitHub and automated activity | Not started             | Connected public repositories provide automated activity without manual publishing | No   |
| 3. Social interaction            | Not started             | Visitors can become ongoing participants                                           | No   |
| 4. Analytics and retention       | Not started             | Creators can see the interest their projects generate and have reasons to return   | No   |
| 5. Conditional expansion         | Not planned             | Depends on evidence                                                                | n/a  |

## What works today

On branch `restart/phase-0`, under `phase0/` (not deployed):

- Five sample project pages and a home page, built from one JSON file per
  project. `npm run build:p0`.
- Five social preview cards (1200×630). `npm run build:og:p0`.
- 25 unit tests and 37 browser tests pass (`npm run test:unit:p0`,
  `npm run test:p0`). Browser tests cover three screen widths, accessibility
  with axe, the timeline styling, the honest states, the disabled email form and
  the notice pages.
- Lint passes for old and new code (`npm run lint`).

On branch `main` (the first attempt, unchanged): builds, 49 browser tests pass.
This is also what CI currently deploys.

## What does not work, or is not verified

- **Email subscriptions do not work.** On the restarted site the form is
  disabled and says so. No provider is chosen (Q1, K1, K2).
- **The double opt-in flow has never been tested with a real provider.**
- **No real projects.** All five pages use labelled fictional projects. The
  validation exit condition needs real creators and real projects.
- The email subscription form and the double opt-in flow do not work (Q1).
- The privacy and subscription notices are drafts with "to be confirmed"
  items in them.
  the measurement worksheet, the hosting and launch checklist (K4).
  creator interview questions, the measurement worksheet, the hosting and launch
  checklist (K4).
- Nothing from the restart is deployed or pushed (K6).

## Phase 0 deliverables (spec §30.2)

| #   | Deliverable                                  | Status                                                                                                                                                 |
| --- | -------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------ |
| 1   | Five production-quality static project pages | Built with sample content; design ready for review. Real projects still needed.                                                                        |
| 2   | Five social preview cards                    | Built for the five sample projects                                                                                                                     |
| 3   | Working email subscription form              | Not working. Rendered disabled with an honest note (Q1)                                                                                                |
| 4   | Real double opt-in confirmation              | Not built, not verified (Q1)                                                                                                                           |
| 5   | Privacy and subscription notices             | Built as marked drafts. Undecided facts are shown as "to be confirmed" and need the decisions in Q1 and Q6, plus a contact address, before public use. |
| 6   | Creator interview questions                  | Written: `docs/phase-0/creator-interview-questions.md`                                                                                                 |
| 7   | Measurement worksheet                        | Written: `docs/phase-0/measurement-worksheet.md`. Needs the analytics tool (Q6) to be filled in.                                                       |
| 8   | Hosting and launch checklist                 | Written: `docs/phase-0/hosting-and-launch-checklist.md`. Every box is unticked.                                                                        |

## What is being built now

Next: wait for the product owner's review of the design and answers to the
open questions (Q1, Q2, Q6), then connect the email provider and build the
double opt-in flow. Everything in Phase 0 that did not need those answers
has been built.
questions, measurement worksheet, hosting and launch checklist). The email
provider question (Q1) is waiting on the product owner.

## Blockers

| Blocker                                              | Blocks                                                  | Needs                                                                         |
| ---------------------------------------------------- | ------------------------------------------------------- | ----------------------------------------------------------------------------- |
| No email provider account                            | Deliverables 3 and 4, and any claim that email works    | Product owner picks a provider and provides an account (Q1)                   |
| No real creators or projects                         | The validation itself, and the Phase 0 exit condition   | Product owner recruits creators and gets permission to publish their material |
| Final domain not decided                             | Canonical URLs, preview URLs, sitemap, email links (Q2) | Product owner decides                                                         |
| No GitHub credentials in the development environment | Pushing the restart branch (K6)                         | Product owner pushes, connects GitHub, or provides access                     |
| No PostgreSQL, Redis or Docker here (K7)             | Nothing in Phase 0; will block Phase 1 testing          | Solve before Phase 1                                                          |

## Open decisions for the product owner

- How to retire the first attempt's `src/`, `scripts/`, `tests/` (decision 0001
  left this open).
- Whether the restart keeps the dark theme only (decision 0002).
- Which site CI should deploy once the restart is reviewed.

## Environment the work runs in

Python 3.12, Node 24, npm, Playwright for Python and Node, network access to
GitHub, PyPI and npm. No root access, no PostgreSQL, Redis or Docker, no GitHub
write access. The sandbox may be recycled, so anything that must survive belongs
in a commit or in `download/`.
