# Guild

Project-first social platform for independent software developers. Each software
project gets a permanent, public, followable home: identity, development history,
automated repository activity, and an audience.

> Build the project home first. Earn the audience second. Build the network third.

## Status

**Phase 0 (validation), restarted on 2026-12-28.** Nothing is launched. Every
page in the repository is a labelled sample used to test the design. Real
project pages replace the samples when creators are recruited.

Start with [`docs/development/CURRENT-STATE.md`](docs/development/CURRENT-STATE.md)
for what works, what does not, and what is blocked. The history of the work is
in [`docs/development/`](docs/development/).

## Repository layout

| Path                         | Contents                                                                                 |
| ---------------------------- | ---------------------------------------------------------------------------------------- |
| `docs/product-spec.md`       | The complete Guild product specification (source of truth)                               |
| `docs/phase-0/`              | Phase 0 guides: interview questions, measurement worksheet, hosting and launch checklist |
| `docs/development/`          | Development log: current state, changelog, decisions, open questions, known issues       |
| `phase0/`                    | The restarted Phase 0 site: project data, templates, styles, build script and tests      |
| `src/`, `scripts/`, `tests/` | The first Phase 0 attempt. Kept unchanged until it is retired (see decision 0001)        |

## Requirements

- Node.js >= 20, npm >= 10
- Python 3 (only as a static file server for tests)

## Commands

Restarted Phase 0 site:

```sh
npm install              # install dev dependencies
npm run build:p0         # render phase0/dist from the project data
npm run build:og:p0      # render the social preview cards into phase0/assets/og
npm run test:unit:p0     # unit tests for the build (Node test runner)
npm run test:p0          # build, then Playwright browser tests
```

First attempt (still in the repository, see the layout above):

```sh
npm run build            # assemble dist/ from src/
npm test                 # build + Playwright tests
```

Both are checked by `npm run lint` (ESLint, Stylelint, Prettier).

## Deployment

The CI workflow deploys the **first attempt's** `dist/` to Cloudflare Pages on
pushes to `main`, when Cloudflare credentials are configured, with `noindex`
headers. The restarted site under `phase0/` is not deployed. Switching
deployment to it is a decision for the product owner.

## License

All rights reserved. See [LICENSE](LICENSE). The font files under
`phase0/assets/fonts` are licensed under the SIL Open Font License; the licence
texts sit next to them.
