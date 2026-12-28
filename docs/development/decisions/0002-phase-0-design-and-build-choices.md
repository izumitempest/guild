# 0002. Phase 0 design and build choices

Date: 2026-12-28

Several small decisions were made together while building the first restarted
project page. They are recorded here so the reasoning is not lost.

## Dark theme only

**Context.** The first attempt had a dark theme, a light theme and a toggle.
Spec §19 proposes "a dark-first interface with restrained accent colours" and
does not ask for a light theme.

**Decision.** Phase 0 ships the dark theme only. No toggle.

**Alternatives.** Keep both themes (doubles the design and contrast-testing
work for a validation build). Ship light-first (goes against the spec's
direction).

**Consequences.** Less surface to get right. Visitors who prefer light schemes
get dark. The light palette is still in `src/styles/tokens.css` on `main` if it
is wanted later. Easy to reverse.

## One template, driven by data files

**Context.** The first attempt hand-wrote each of the five pages, so project
data was typed into the page and again into the Open Graph data.

**Decision.** Each project is one JSON file validated at build time. One HTML
skeleton and a small renderer produce every page. The JSON files are close to
what Phase 1 will need as seed data.

**Consequences.** Five pages cannot drift apart. A bad data file stops the
build with a message naming the file and field. Per-project identity comes from
an accent colour, the status, and the real differences between projects
(repository or not, idle or active), not from hand-decorating each page.

## Zero new dependencies for the build

**Context.** The pages could be rendered with a templating library or with
Django's template engine, which Phase 1 will use.

**Decision.** The renderer is plain Node with template literals, split into
small modules. No new packages.

**Alternatives.** Django templates now (brings Django in a phase early, splits
the toolchain between Python and Node, and the template would still change a
lot in Phase 1: URL tags, auth state, pagination). A small templating library
(a new dependency for something 250 lines of plain code does).

**Consequences.** Phase 0 stays Node-only and matches its own test tooling. In
Phase 1 the HTML gets ported to Django templates; the CSS, the data files and
the design decisions carry over unchanged.

## Sample data policy

**Context.** The product owner's rules: never invent developers, statistics or
user activity, but clearly labelled sample content is allowed for design
testing.

**Decision.**

- Every sample page carries a banner at the top saying it is a sample, and is
  marked `noindex`. The build refuses to build a project that is not marked as
  a sample.
- Sample data uses realistic numbers where the layout depends on them (star
  counts, dates, language percentages). Without them the layout cannot be
  tested.
- No invented people. The creator is shown as "Sample creator".
- No sample comments, follower counts or subscriber counts. Those sections show
  their real pre-launch state.
- No fake product screenshots. Labelled placeholder frames mark where real
  screenshots go.

**Consequences.** The pages can be judged as a design without pretending
anything on them is real. Real project pages will replace the samples once
creators are recruited.
