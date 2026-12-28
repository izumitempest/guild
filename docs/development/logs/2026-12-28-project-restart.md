# 2026-12-28 — Project restart

## What this is

Guild is being restarted from the specification. This entry records what existed
before the restart, what I checked, what I found, what is being kept, what is
being rebuilt, and what the first task is.

## What existed before the restart

### The workspace

The working directory I was given contained one file: `product-spec.md`, attached
by the product owner. It was not a Git repository. There were no other chats with
saved files for this project, so there was no local working copy to inspect and
no way to see uncommitted changes on the product owner's own machine.

### The GitHub repository

`https://github.com/izumitempest/guild` is public and reachable over plain
HTTPS `git`. `git ls-remote` showed a single branch:

```
4eddae53e4d9a7407f02e43a79e36a7173417e43  HEAD
4eddae53e4d9a7407f02e43a79e36a7173417e43  refs/heads/main
```

After cloning:

- One branch (`main`). No other branches, no tags.
- 20 commits, dated 2026-12-12 to 2026-12-21, all by one author.
- 50 tracked files.
- `docs/product-spec.md` in the repo is byte-for-byte identical to the attached
  `product-spec.md` (checked with `diff`, no differences).

The 20 commits are a first attempt at Phase 0: scaffolding, a design system,
five "illustrative" project pages (Ferroline, Mossbank, Tideglass, Loam,
Persimmon), five Open Graph images, a Playwright test suite, and a Cloudflare
Pages deploy workflow.

### Repository layout on `main`

```
.github/workflows/ci.yml        lint + build + Playwright, then deploy to Cloudflare Pages
docs/product-spec.md            the spec
docs/phase-0/subscription-verification.md   how to manually verify the email flow
scripts/build.mjs               hand-written static build (partial expansion, CSS concat)
scripts/render-og.mjs           renders the five OG images with Playwright
scripts/probe-colors.mjs        colour sampling helper
src/pages/index.html            project index
src/pages/projects/<slug>/      five project pages, 450–550 lines of HTML each
src/partials/                   masthead, footer, notice strip, subscribe form
src/styles/                     tokens, base, components, pages, projects (1700 lines CSS)
src/assets/fonts/               Fraunces, Inter, JetBrains Mono (woff2, latin subsets)
src/assets/og/                  five PNG preview images
src/og/projects.json            data used only for the OG images
tests/                          6 Playwright specs (smoke, a11y, SEO, identity, subscribe)
```

## What I ran, and what happened

I ran these against a scratch copy in `/tmp`, not against the working clone.

| Command                                          | Result                           |
| ------------------------------------------------ | -------------------------------- |
| `npm ci`                                         | OK, 235 packages                 |
| `npm run build`                                  | OK, "Built 6 page(s) into dist/" |
| `npm run lint` (eslint, stylelint, prettier)     | Passed                           |
| `npm run validate:html`                          | Passed                           |
| `npx playwright test` (first run)                | **Failed**: 1 passed, 48 failed  |
| `npx playwright install chromium-headless-shell` | Downloaded the missing browser   |
| `npx playwright test` (second run)               | **49 passed**                    |

The first test run failed for an environment reason, not a repo reason: the
lockfile resolves to Playwright 1.66, which wants `chromium_headless_shell-1259`,
and the sandbox only had revision 1200 cached. Worth remembering: a green CI on
GitHub does not mean the suite runs anywhere else without that download step.

I also rendered the index and three project pages at 1440×900 and one at 390×844
and looked at them.

## What I think of the old work

### Worth keeping

- **The visual identity.** Warm ink dark palette, mint accent, Fraunces for
  display type, Inter for body, JetBrains Mono for metadata. It is restrained,
  it does not look like a neon dashboard, and it fits the spec's "dark-first with
  restrained accents" direction (§19). The font files are genuine (I read the
  font name tables) and all three are SIL OFL.
- **The discipline of labelling sample content.** Every page carries a pre-launch
  notice strip and inline "illustrative" markers. That matched the product
  owner's rule about never presenting sample content as real.
- **Generating preview images from HTML with Playwright.** One template, real
  fonts, a screenshot at 1200×630. It keeps the preview cards in step with the
  page design for free.
- **The test approach.** Smoke tests, axe accessibility scans, contrast checks in
  both themes, SEO metadata checks, and a subscribe test that intercepts the
  provider request so no real email is sent. These are the right kinds of tests
  for Phase 0.
- **The build and CI tooling choices.** Zero runtime dependencies. ESLint,
  Stylelint, Prettier and html-validate all passed and are cheap to keep.

### Not worth keeping as-is

- **Five hand-written, near-duplicate pages.** Each page is 450–550 lines of HTML
  with the project's name, tags and release data typed into the page _and_ again
  into `src/og/projects.json`. Change a tagline and two files drift apart. This
  is the main structural problem.
- **The timeline.** It is a plain list with small dates. The spec calls the
  timeline a core part of the product (§9.1) and the product owner asked for
  useful timelines specifically. It needs a real design.
- **The three dimensions are not visible.** The spec is emphatic that existence,
  activity and participation are different things (§1.6). The old page mixes
  them: "stars" sits in the same panel as "latest release", and nothing on the
  page says whether a project is idle or manually maintained (§9.2 requires both).
- **The email flow.** The form posts to a placeholder URL and the landing pages
  were never built. See K1 and K2 in `KNOWN-ISSUES.md`.
- **Four Phase 0 documents that the README claims exist but do not.** See K3 and
  K4.

### Neither kept nor rebuilt yet

- The light theme and theme toggle. The spec does not ask for a light theme. I
  have not decided whether the restart keeps it; that gets its own decision
  record when the design system task starts.

## What happens to the old work

Nothing on `main` is changed, deleted or rewritten. The restart happens on a new
branch, `restart/phase-0`, created from `main` at `4eddae5`. The old `src/`,
`scripts/` and `tests/` stay in the tree untouched until the product owner
decides how they should be retired. That is decision `0001`.

## Environment findings

These affect what can be verified here, so they are recorded rather than
discovered again later.

- **No GitHub write access.** No credentials, no `gh`. Commits are local until
  the product owner pushes or provides access (K6).
- **The GitHub REST API is rate-limited** for unauthenticated requests from this
  IP (K8). Plain `git` works.
- **No PostgreSQL, Redis or Docker**, and no root to install them (K7). Phase 0
  does not need them. Phase 1 will.
- **Available**: Python 3.12, Node 24, npm, Playwright (Python 1.57 and Node
  1.66 after download), network access to GitHub and PyPI/npm.
- **Cannot send real email** from here without a provider account. Not that we
  should without asking.

## Git identity used for restart commits

The sandbox has no identity configured for this project. I set a repo-local
identity, `Guild Dev Agent <dev-agent@guild.invalid>`, so the restart commits are
clearly distinguishable from the product owner's commits. `.invalid` is a
reserved TLD that can never receive mail. The product owner can change this.

## What is being kept, rebuilt and started

**Kept:** the spec, the licence file, the visual tokens (palette, type, spacing),
the font files, the preview-image approach, the test tooling, the lint and
formatting setup, the `noindex`-until-approved behaviour in the build.

**Rebuilt:** the project page as one template driven by per-project data files, a
proper timeline, explicit existence/activity/participation separation, honest
idle and manually-maintained states, the email capture and confirmation flow,
the privacy and subscription notices, the interview questions, the measurement
worksheet, the hosting and launch checklist, the README, this log structure.

**First task:** set up this logging structure and record the starting position.
Second task: the design system and a single project page generated from data,
checked at desktop, tablet and mobile widths.

## Commits

- `2bc3069` docs: add development log structure and record the project restart
