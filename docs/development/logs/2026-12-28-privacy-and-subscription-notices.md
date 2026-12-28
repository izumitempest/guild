# 2026-12-28 — Privacy and email subscription notices

## Task

Phase 0, task 3. Spec §30.2 deliverable 5: "Basic privacy and subscription
notices". These are the first pages on the restarted site that are not sample
pages. They describe what the validation build actually does with data.

Started: see the result section at the bottom.

## Approach

- Two pages, `/privacy/` and `/subscriptions/`, built through the same static
  build as the project pages.
- Written as plain English and marked as drafts. Several facts are not decided
  yet (the email provider, the analytics tool, the contact address). Those are
  written as visible "to be confirmed" markers in the text instead of being
  invented. Each marker is listed under "Still incomplete" below.
- Linked from the footer of every page and from next to the email form.

## Result

### What was built

- `/privacy/` and `/subscriptions/` on the restarted site, built through the
  same static build. They use a new `templates/document.html` shell and a
  `document.css` stylesheet. Real pages carry a neutral "Guild is pre-launch"
  banner; only sample pages carry the amber sample banner.
- Both notices are marked as drafts in a visible callout. Facts that are not
  decided are written as italic "to be confirmed" items rather than invented.
- Every page footer now links to both notices. The disabled email form links to
  the subscription notice.
- The build refuses to build a file in `templates/pages/` that has no title and
  description entry in `build.mjs`.

### Files added or changed

Added: `phase0/templates/document.html`, `phase0/templates/pages/privacy.html`,
`phase0/templates/pages/subscriptions.html`, `phase0/styles/document.css`.

Changed: `phase0/scripts/build.mjs` (document pages, `readdir` import),
`phase0/scripts/lib/sections.mjs` (link by the form), `phase0/templates/page.html`
and `index.html` (footer links), `phase0/tests/helpers.js` and
`phase0/tests/page.spec.js` (new pages and three new tests).

### Problems hit and fixes

1. I added a parameter to a function call but not to the function's signature.
   The build failed with "documentTemplate is not defined". Fixed the signature.
2. `readdir` was used without being imported. Build failed; added the import.
3. Prettier split inline phrases onto separate lines, which put a visible space
   before punctuation in the notices ("to be confirmed ."). Pulled the
   punctuation back and marked the prose block `prettier-ignore` so the
   formatter leaves the prose alone. The rest of each notice is still formatted.

### Commands run and results

| Command                                                     | Result                |
| ----------------------------------------------------------- | --------------------- |
| `node phase0/scripts/build.mjs`                             | OK, "Built 8 page(s)" |
| `node --test "phase0/tests/unit/*.test.mjs"`                | **25 passed**         |
| `npx playwright test --config phase0/playwright.config.mjs` | **37 passed**         |
| `npm run lint`                                              | Passed                |

### Still incomplete

These facts must be filled in before the notices are shown to the public. Each
one is marked "to be confirmed" in the page text.

- Who operates Guild, and a contact address (privacy).
- The email provider (privacy and subscriptions). Open question Q1.
- The analytics tool and its retention period (privacy). Open question Q6.
- The hosting provider and its log retention (privacy). Cloudflare Pages is
  what the CI workflow targets, but nothing is deployed from the restart.
- Legal basis wording for the regions where Guild operates (privacy). Needs a
  legal review.
- The maximum number of emails per project per month (subscriptions).
