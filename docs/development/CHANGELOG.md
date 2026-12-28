# Changelog

One line per change, newest first. Full explanations are in `logs/`, decisions
in `decisions/`.

## 2026-12-28

### Added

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

### Changed

- `package.json`: added `build:p0`, `test:unit:p0` and `test:p0` scripts; the
  lint script now also checks `phase0/styles`. The existing `build` and `test`
  scripts still run the first attempt's site.
- `eslint.config.mjs`: `URL` added as a global, browser globals allowed in
  `phase0/tests`, `phase0/dist` ignored.

### Fixed

- Impossible calendar dates such as 2026-02-30 were accepted by the date
  parser; now rejected. Caught by a unit test.
- Dates on the page were printed without the year; now included.
- Timeline text rendered in the narrow marker column on mobile; fixed.

### Known issues recorded

- K1 to K8 listed in `KNOWN-ISSUES.md`, including a subscribe form that posts to
  a placeholder address and four Phase 0 deliverables that were never created.
- K5 (font licence text missing) closed: licence files added under
  `phase0/assets/fonts`.
