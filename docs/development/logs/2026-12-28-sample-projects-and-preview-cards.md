# 2026-12-28 — Remaining sample projects and preview cards

## Task

Phase 0, task 2. Add the other four sample projects so there are five pages
again, each one exercising a different real-world state the spec says the page
must represent honestly. Generate the five social preview cards. Make CI run the
new tests. Rewrite the README so it describes what is actually in the repository.

## What each sample page is for

| Project   | State it exercises                                                                                                         |
| --------- | -------------------------------------------------------------------------------------------------------------------------- |
| Ferroline | Connected repository, active, creator writes logs. The rich case.                                                          |
| Mossbank  | Repository active with releases, but the creator has never written a log. Activity without participation.                  |
| Tideglass | No repository at all. Manually maintained, no releases, last update months ago.                                            |
| Loam      | Long release history across two years, idle for five months. Tests the year change in timeline labels and a long timeline. |
| Persimmon | Creator archived the project and the repository is archived on GitHub. Two separate facts that must not be merged.         |

## What changed

- `phase0/data/projects/`: added `mossbank.json`, `tideglass.json`, `loam.json`,
  `persimmon.json`.
- `phase0/scripts/lib/sections.mjs`: the timeline's side label now describes
  only what that timeline contains ("creator updates", "repository activity", or
  both). Before, a page with no repository still said "repository activity".
  Also changed the order of colours in the language bar; the first two were too
  similar for warm accents such as Persimmon's.
- `phase0/scripts/render-og.mjs`: new. Renders one 1200×630 PNG per project from
  an HTML card that uses the same fonts and colours as the site, with the
  project's accent, its monogram tile and a small timeline motif. Sample cards
  carry a "Sample page" label. Output goes to `phase0/assets/og/`.
- `phase0/tests/page.spec.js`: the two state tests that were skipped now run,
  because the projects they need exist. The home page test expects one "sample
  page" label per project.
- `phase0/tests/unit/build.test.mjs`: added a test that every project has a
  preview card that is a 1200×630 PNG (reads the PNG header, no extra library).
- `package.json`: added `build:og:p0`.
- `.github/workflows/ci.yml`: added two steps that run the restarted site's unit
  tests and build-plus-browser-tests after the first attempt's checks.
- `README.md`: rewritten. It now points to the development log, describes both
  the restarted site and the first attempt, and states plainly that only the
  first attempt is deployed. Closes K3.

## Problems hit and fixes

- The manually-maintained test looked for `#repository-title`. The panel for a
  project without a repository is titled "Maintenance" and uses
  `#maintenance-title`, which is correct. The test was wrong. Fixed the test and
  added a check that no repository panel exists on that page.
- My first version of the preview-card test read a data file it did not need.
  Rewrote it to list the data directory directly.

## Commands run and results

| Command                                                                 | Result                                                        |
| ----------------------------------------------------------------------- | ------------------------------------------------------------- |
| `node phase0/scripts/build.mjs`                                         | OK, "Built 6 page(s) (5 sample projects)"                     |
| `node phase0/scripts/render-og.mjs`                                     | OK, rendered 5 PNG files, each 1200×630 (checked with Pillow) |
| `node --test "phase0/tests/unit/*.test.mjs"`                            | **25 passed**                                                 |
| `npx playwright test --config phase0/playwright.config.mjs` (first run) | 27 passed, **1 failed** (wrong id in a test, see above)       |
| `npx playwright test --config phase0/playwright.config.mjs` (after fix) | **28 passed**                                                 |
| `npm run lint` (old and new code)                                       | Passed                                                        |
| `npm test` (first attempt's own build and suite)                        | **49 passed** (its suite needs its own `dist/`; see note)     |

Screenshots of all five pages were reviewed at 1440 wide, plus the preview card
for Persimmon.

## Still incomplete

- Email capture and the double opt-in flow (blocked on Q1).
- Privacy and subscription notices, creator interview questions, measurement
  worksheet, hosting and launch checklist.
- CI has the new steps but I could not run GitHub Actions from here. The steps
  were run locally with the same commands and passed.
- The first attempt's site is still the one CI deploys.

Note on the first attempt's suite: running `npx playwright test` at the
repository root without building first times out, because its web server is
told to serve `dist/` and that folder does not exist in a fresh clone until
`npm run build` has run. `npm test` does the build first and works. I did not
change the first attempt's scripts.

## Commits

See `CHANGELOG.md`.
