# Guild

Project-first social platform for independent software developers. Each software
project gets a permanent, public, followable home: identity, development history,
automated repository activity, and an audience.

> Build the project home first. Earn the audience second. Build the network third.

## Status

**Phase 0 (validation), restarted on 2026-12-28.** Nothing is launched. Every
project page in the repository is a labelled sample used to test the design.
Real project pages replace the samples when creators are recruited.

Start with [`docs/development/CURRENT-STATE.md`](docs/development/CURRENT-STATE.md)
for what works, what does not, and what is blocked. The history of the work is
in [`docs/development/`](docs/development/).

## Repository layout

| Path                         | Contents                                                                                                                                                                         |
| ---------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `docs/product-spec.md`       | The complete Guild product specification (source of truth)                                                                                                                       |
| `docs/phase-0/`              | Phase 0 guides: deployment, email setup, creator content and the public repository, creator experiment, privacy preparation, measurement worksheet, hosting and launch checklist |
| `docs/development/`          | Development log: current state, changelog, decisions, open questions, known issues                                                                                               |
| `artifacts/visual-qa/`       | Screenshots from visual reviews, with a written record                                                                                                                           |
| `phase0/`                    | The restarted Phase 0 site: project data, templates, styles, build script, email endpoint and tests                                                                              |
| `src/`, `scripts/`, `tests/` | The first Phase 0 attempt. Kept unchanged until it is retired (see decision 0001)                                                                                                |

Inside `phase0/`:

| Path                    | Contents                                                                              |
| ----------------------- | ------------------------------------------------------------------------------------- |
| `data/projects/*.json`  | One file per project. The pages are generated from these.                             |
| `templates/`, `styles/` | Page skeletons and the design system                                                  |
| `scripts/build.mjs`     | Renders `dist/` from the data                                                         |
| `scripts/serve.mjs`     | Serves `dist/` and the email endpoint on any machine with Node                        |
| `functions/api/`        | The email endpoint, which also runs as a Cloudflare Pages Function                    |
| `tests/`                | Unit tests, browser tests, the test server and a stress fixture that only tests build |

## Requirements

- Node.js >= 20, npm >= 10
- One-time setup after installing dependencies:

  ```sh
  npx playwright install chromium
  ```

  Both browser test suites need this. Without it every browser test fails with
  "Executable doesn't exist".

- Python 3, only for the first attempt's local server and tests

## Commands

Restarted Phase 0 site:

```sh
npm install                 # install dev dependencies
npx playwright install chromium   # once per machine
npm run build:p0            # render phase0/dist from the project data
npm run build:og:p0         # render the social preview cards into phase0/assets/og
npm run serve:p0            # serve the site and the email endpoint on :8080
npm run test:unit:p0        # unit tests for the build and the email endpoint
npm run test:p0             # build, then Playwright browser tests
npm run validate:html:p0    # validate the generated HTML (run build:p0 first)
npm run check:p0            # build, HTML validation, unit tests and browser tests
npm run capture:visual-qa   # screenshots for a visual review, into artifacts/visual-qa/<date>/
```

`build:p0:test` builds with one extra project, `tests/fixtures/stress-test.json`,
that has very long names and many timeline entries. The browser tests use it.
It is never part of a normal build.

`build:p0` reads `SITE_URL` from the environment. When it is not set, canonical
and social links are left out of the pages rather than pointing at a made-up
domain. See [`docs/phase-0/email-setup.md`](docs/phase-0/email-setup.md) for the
variables the email endpoint needs.

First attempt (still in the repository, see the layout above):

```sh
npm run build               # assemble dist/ from src/
npm test                    # build + Playwright tests
npm run validate:html       # validate dist/
```

`npm run lint` checks ESLint, Stylelint and Prettier across old and new code.

## Deployment

The CI workflow deploys the **first attempt's** `dist/` to Cloudflare Pages on
pushes to `main`, when Cloudflare credentials are configured, with `noindex`
headers. The restarted site under `phase0/` is not deployed. The steps for a
preview of it, what was checked locally and what was not, are in
[`docs/phase-0/deployment.md`](docs/phase-0/deployment.md). Switching
deployment to it is a decision for the product owner.

## License

All rights reserved. See [LICENSE](LICENSE). The font files under
`phase0/assets/fonts` are licensed under the SIL Open Font License; the licence
texts sit next to them.
