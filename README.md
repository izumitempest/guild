# Guild

Project-first social platform for independent software developers. Each software
project gets a permanent, public, followable home: identity, development
history, automated repository activity, and an audience.

> Build the project home first. Earn the audience second. Build the network third.

## Status

**Phase 0 — validation.** Five production-quality, static, illustrative project
pages plus a double-opt-in email capture, used to validate whether independent
developers value and share a dedicated project page before the Django platform
(spec §33, Phases 1–4) is built. Everything public at this stage is explicitly
labelled as illustrative until real creators contribute projects and authorise
publication.

## Repository layout

| Path                   | Contents                                                                      |
| ---------------------- | ----------------------------------------------------------------------------- |
| `docs/product-spec.md` | The complete Guild product specification (source of truth)                    |
| `docs/phase-0/`        | Phase 0 guides: deployment, measurement, creator interviews, launch checklist |
| `src/`                 | Phase 0 static site source (pages, partials, styles, scripts)                 |
| `scripts/`             | Build and image-generation tooling (Node, no runtime dependencies)            |
| `tests/`               | Playwright functional, accessibility and SEO tests                            |

## Requirements

- Node.js ≥ 20, npm ≥ 10
- Python 3 (only as a static file server for tests)

## Common commands

```sh
npm install        # install dev dependencies
npm run build      # assemble dist/ from src/
npm run serve      # serve dist/ locally on :4173
npm test           # build + Playwright tests
```

## Deployment

Staging deploys to Cloudflare Pages via GitHub Actions (Wrangler direct
upload) after CI passes. Pages are served with `noindex` until real creator
projects replace the illustrative ones and launch is explicitly approved.
See `docs/phase-0/deployment.md`.

## License

All rights reserved. See [LICENSE](LICENSE).
