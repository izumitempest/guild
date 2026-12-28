# 2026-12-28 — Design system and data-driven project page

## Task

Phase 0, task 1. Build the design foundation for the restarted Phase 0 site and
produce a single project page from it, generated from a data file rather than
hand-written, and check it at desktop, tablet and mobile widths.

This is the start of the work. The result section at the bottom is filled in as
the task progresses.

## Plan

1. Create `phase0/` for the restarted static site. Leave the old `src/`,
   `scripts/` and `tests/` untouched (decision 0001).
2. Carry the visual tokens over from the first attempt: warm ink palette,
   Fraunces for display, Inter for body, JetBrains Mono for metadata, the
   spacing scale and the shape values.
3. Copy the font files across and ship the SIL OFL licence text with them
   (closes K5). Checked with fontTools first: all four files are real variable
   fonts, so the weight ranges declared in `@font-face` are honest.
4. Write the project page as one HTML skeleton plus one JSON file per project.
   The build script renders the repeating parts (tags, timeline entries,
   repository rows) from the data.
5. Design the page around the spec's §9.1 structure, with three things the first
   attempt did not do:
   - existence, activity and participation shown as separate things;
   - honest idle and "manually maintained" states (§9.2);
   - a timeline where creator-written entries and GitHub-imported entries look
     visibly different (§9.3).
6. Use placeholder frames where screenshots will go. No fake product screenshots.
7. Build, screenshot at 1440, 820 and 390 wide, fix what looks wrong.
8. Add tests for the build and the page.

## Decisions to record when the task finishes

- Dark theme only for Phase 0 (no light theme, no toggle).
- Zero new runtime dependencies: the page renderer is a small Node script.
- Sample data policy: realistic numbers for layout testing, a banner on every
  sample page, no invented people, no sample comments or follower counts.

## Result

### What was built

- `phase0/` now holds the restarted static site: one JSON file per project in
  `data/projects/`, one HTML skeleton in `templates/page.html`, five stylesheets
  in `styles/`, and a build script in `scripts/` that renders each page from the
  data. Changing a tagline now means editing one file.
- The page follows the spec's §9.1 structure and adds three things the first
  attempt did not have:
  - an activity summary strip with three separate facts: latest release, last
    activity (or last update for manually maintained projects), and how many
    development logs the creator has written;
  - a timeline where creator-written entries have a filled marker and
    GitHub-imported entries a hollow one, with "by the creator" or "from GitHub"
    written next to each;
  - honest states: a project with no repository says it is manually maintained,
    a project with no development logs says "None yet" instead of showing a zero.
- Screenshots are placeholder frames labelled as such. No invented product
  screenshots.
- The subscribe form renders disabled with the note "Email following is not
  connected in this build yet", because no provider exists (open question Q1).
  The build refuses to run if an endpoint is configured, rather than guessing a
  provider's field names.
- Fonts were copied across with their three SIL OFL licence files. That closes
  K5.
- One sample project (Ferroline) exercises the "connected and active" state.

### Files added or changed

Added under `phase0/`: `scripts/build.mjs`, `scripts/lib/{data,format,html,sections}.mjs`,
`styles/{tokens,base,components,project,index}.css`, `templates/{page,index}.html`,
`data/projects/ferroline.json`, `assets/fonts/*` (fonts plus `OFL-*.txt`),
`playwright.config.mjs`, `tests/helpers.js`, `tests/page.spec.js`,
`tests/unit/build.test.mjs`.

Changed: `package.json` (new scripts `build:p0`, `test:unit:p0`, `test:p0`; the
lint script now covers `phase0/styles`), `eslint.config.mjs` (URL global, test
globals for `phase0/tests`, ignore `phase0/dist`).

### Problems hit and fixes

1. **Giant arrow icons.** The inline SVG for external-link arrows had no size,
   so it stretched to fill its container and made the mobile page 11,590px tall.
   Fixed by giving icons explicit `width`/`height` and a `svg.icon` rule sized
   in `em`.
2. **Timeline text in the wrong column on mobile.** Each timeline entry is a
   grid with three children (date, marker, body). On small screens the grid had
   two columns, so the body dropped into the narrow marker column and the text
   wrapped to one or two words per line. Fixed by making the marker span both
   rows and giving date and body the wide column. Mobile page height went from
   11,590px to 6,751px.
3. **Impossible dates were accepted.** `new Date('2026-02-30T12:00:00Z')` does
   not fail in JavaScript; it rolls forward to 2 March. The unit test caught
   this. `parseDate` now compares the round trip and rejects the value.
4. **Dates printed without a year.** `formatDay` used an `Intl` formatter that
   only had day and month, so the page said "19 Oct". The page had been showing
   this and I had not noticed until the unit test failed. Fixed by adding the
   year.
5. **Two unit tests were wrong, not the code.** I attached repository and
   release data with date strings to an already validated project, so the
   renderers received strings where they expected `Date` objects. Rewrote the
   tests to add the data before validation.
6. **Wrong import in the browser tests.** I imported `expect` and `test` from
   `@axe-core/playwright`, which only exports `AxeBuilder`. Fixed the import.
7. Lint findings: `URL` was not in the ESLint globals list, three Stylelint
   rule violations in the new CSS (all auto-fixable). All fixed.

### Commands run and results

| Command                                                            | Result                                                                                        |
| ------------------------------------------------------------------ | --------------------------------------------------------------------------------------------- |
| `node phase0/scripts/build.mjs`                                    | OK, "Built 2 page(s)"                                                                         |
| `node --test "phase0/tests/unit/*.test.mjs"` (first run)           | **20 passed, 4 failed** (see problems 3, 4, 5)                                                |
| `node --test "phase0/tests/unit/*.test.mjs"` (after fixes)         | **24 passed**                                                                                 |
| `npx playwright test --config phase0/playwright.config.mjs`        | **14 passed, 2 skipped** (the two state tests wait for sample projects that do not exist yet) |
| `npm run lint` (eslint, stylelint, prettier over old and new code) | Passed                                                                                        |

Screenshots were checked at 1440, 820 and 390 wide for the Ferroline page and at
1440 for the home page.

### Still incomplete

- Only one of the five sample projects exists. The remaining four should each
  exercise a different honest state: repository active but no creator logs, no
  repository at all, long history but idle, creator-archived with an archived
  repository.
- Social preview images are not generated for the new pages yet. The `og:image`
  URL already points at where they will be.
- Email capture is not connected (Q1). The privacy and subscription notices do
  not exist yet.
- The old `src/`, `scripts/`, `tests/` are still in the tree. The root `build`
  and `test` scripts still run the old site. CI does not run the new tests yet.
- Light theme: see decision 0002.

### Commits

See `CHANGELOG.md`.
