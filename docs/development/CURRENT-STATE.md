# Current state

Last updated: 2026-12-28 (project restart)

Read this first. It says what works, what does not, what is being built and what
is blocked. Details are in the logs.

## Where we are

Phase 0 (validation) has just been restarted. Nothing from the restart is
deployed. Nothing has been pushed to GitHub from the development environment.

| Phase                            | Status                           | Exit condition                                                                     | Met? |
| -------------------------------- | -------------------------------- | ---------------------------------------------------------------------------------- | ---- |
| 0. Validation                    | **In progress, restarted today** | Evidence that real creators value and share their project pages                    | No   |
| 1. Public project foundation     | Not started                      | A developer can register, create, publish and share a working public page          | No   |
| 2. GitHub and automated activity | Not started                      | Connected public repositories provide automated activity without manual publishing | No   |
| 3. Social interaction            | Not started                      | Visitors can become ongoing participants                                           | No   |
| 4. Analytics and retention       | Not started                      | Creators can see the interest their projects generate and have reasons to return   | No   |
| 5. Conditional expansion         | Not planned                      | Depends on evidence                                                                | n/a  |

## What works today

On branch `main` (the first Phase 0 attempt, unchanged):

- A static build that produces six pages (index plus five sample project pages).
- Lint, formatting and HTML validation pass.
- 49 Playwright tests pass (smoke, accessibility, contrast, SEO metadata,
  subscribe form against an intercepted provider request).
- Five Open Graph preview images exist.

On branch `restart/phase-0` (the restart):

- The development log structure under `docs/development/`.

## What does not work, or is not verified

- **Email subscriptions do not work.** The form posts to a placeholder address
  and no confirmation email has ever been sent (K1, K2).
- **The double opt-in flow has never been tested with a real provider.**
- **No real projects.** All five pages use labelled fictional projects. The
  validation exit condition needs real creators and real projects.
- Four Phase 0 deliverables do not exist yet: privacy and subscription notices,
  creator interview questions, the measurement worksheet, the hosting and launch
  checklist (K4).
- Nothing is deployed from the restart branch.

## Phase 0 deliverables (spec §30.2)

| #   | Deliverable                                  | Status                                                                        |
| --- | -------------------------------------------- | ----------------------------------------------------------------------------- |
| 1   | Five production-quality static project pages | First attempt exists with sample content; being rebuilt on the restart branch |
| 2   | Five social preview cards                    | Exist for the first attempt; will be regenerated for the new pages            |
| 3   | Working email subscription form              | Not working (K1)                                                              |
| 4   | Real double opt-in confirmation              | Not built, not verified (K1, K2)                                              |
| 5   | Privacy and subscription notices             | Missing                                                                       |
| 6   | Creator interview questions                  | Missing                                                                       |
| 7   | Measurement worksheet                        | Missing                                                                       |
| 8   | Hosting and launch checklist                 | Missing                                                                       |

## What is being built now

1. Logging structure and restart record (done, see the changelog).
2. Next: the design system and a project page generated from one data-driven
   template, checked at desktop, tablet and mobile widths.

## Blockers

| Blocker                                              | Blocks                                                  | Needs                                                                         |
| ---------------------------------------------------- | ------------------------------------------------------- | ----------------------------------------------------------------------------- |
| No email provider account                            | Deliverables 3 and 4, and any claim that email works    | Product owner picks a provider and provides an account (Q1)                   |
| No real creators or projects                         | The validation itself, and the Phase 0 exit condition   | Product owner recruits creators and gets permission to publish their material |
| Final domain not decided                             | Canonical URLs, preview URLs, sitemap, email links (Q2) | Product owner decides                                                         |
| No GitHub credentials in the development environment | Pushing the restart branch (K6)                         | Product owner pushes, connects GitHub, or provides access                     |
| No PostgreSQL, Redis or Docker here (K7)             | Nothing in Phase 0; will block Phase 1 testing          | Solve before Phase 1                                                          |

## Environment the work runs in

Python 3.12, Node 24, npm, Playwright for Python and Node, network access to
GitHub, PyPI and npm. No root access, no PostgreSQL, Redis or Docker, no GitHub
write access. The sandbox may be recycled, so anything that must survive belongs
in a commit or in `download/`.
