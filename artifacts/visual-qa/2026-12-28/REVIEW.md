# Visual review record — 28 December 2026

Review of the restarted Phase 0 site: the home page, the five sample project
pages, the privacy notice, the email subscription notice, the email form's
states, and one stress fixture that is not part of the site.

**Result: no layout defect was found on any page or screen size after the
fixes listed below.** The limits of the review are listed at the end; read them
before treating that as more than it is. In particular, nobody other than the
development agent has looked at these pages, and several form states were never
captured as pictures.

## Second look on 29 December 2026

Before the Phase 0 handover, every file in this folder was opened again and
looked at, and the whole set was captured a second time from the final code:

- **All 106 images were opened**, most of them on contact sheets that place
  several images side by side. The size of the copy I looked at, relative to
  the original: first screens at 1440 and 1280 at 67 %, the other first
  screens at 100 %; whole pages at 1440 and 1280 at 55 %, at 768 at 50 %, at
  390 and 360 at 100 %; form states at 100 %. The per-file record is
  `INVENTORY.md`.
- **24 files had not been opened on 28 December** and were opened for the first
  time: the whole pages at 1280 and at 360 of the nine pages, every whole page
  of the not-found page, and its first screen at 1280. No problem was found in
  any of them. At 1280 the layout is the one at 1440 with narrower margins. At
  360 the long names, addresses and tags of the stress fixture wrap inside the
  column.
- **Second capture.** All 56 views were captured again with Chromium
  160.0.8195.19 and compared with the files in this folder after the same
  palette reduction: 106 of 106 are pixel-identical, every page height is the
  same, and there was no overflow, console error or failed request
  (`recheck-2026-12-29.json`). The files in this folder therefore show exactly
  what the final Phase 0 code renders.
- **One observation, not changed.** On short pages (the not-found page and the
  subscription status page) the footer follows the content and the rest of the
  screen below it stays empty; no page pins its footer to the bottom of the
  screen. It is the same on both pages. Left as it is and recorded in
  `KNOWN-ISSUES.md` for the product owner to decide.
- **Correction to this record.** The first version of this file said the
  whole pages at 360 were not opened and that the screenshots were "the final
  captures, taken after the last fix". The first was true on 28 December and
  is no longer; the second was more than the manifest could show, because the
  manifest did not record the browser or prove which code produced the images.
  The second capture above is the evidence for that statement now.
- On the final code, lint passed, HTML validation passed, 54 unit tests passed
  and 84 browser tests passed (0 failed, 0 skipped). The 47 unit tests mentioned
  below were the count on 28 December.

## How the review was done

1. The site was built (`npm run build:p0`) and served by the test server from
   `phase0/tests/support/server.mjs`. That server runs the real pages and the
   real email endpoint, with a stand-in for Buttondown, so no email can be sent
   from a review.
2. `node phase0/scripts/capture-visual-qa.mjs --date 2026-12-28` opened every
   page in headless Chromium (Playwright) at five viewport sizes, waited for
   the fonts, and saved two screenshots per page and size: what the visitor
   sees first (`-viewport.png`) and the whole page (`-full.png`). It also
   saved six screenshots of the email form's states.
3. For every capture the script recorded in `manifest.json` whether the page
   was wider than the viewport, whether the browser console showed an error,
   and whether any request failed.
4. I opened the screenshots and looked at them. To keep the number of images
   manageable I combined them into contact sheets first: the 1440 and 1280
   first screens side by side at full size, the 768, 390 and 360 first screens
   side by side at full size, the whole 1440 page at 55 %, the whole 768 page
   at 50 %, and the whole 390 page cut into strips at full size. I opened
   places I changed again as element screenshots and as crops from the stored
   captures.
5. After each fix I rebuilt, re-ran the tests, captured everything again, and
   looked at the changed places again.

The screenshots in this folder were captured on 28 December in several rounds,
the last after the last fix. Forty of the larger files were converted to a
256-colour palette to keep the folder small (15.4 MB down to 8.3 MB). Letter
edges in those files can differ very slightly from what the browser drew. The
manifest of 28 December does not record the browser build; the second capture
on 29 December (above) used Chromium 160.0.8195.19 and matched every image.

## Viewport sizes

| Name in file names     | Size       |
| ---------------------- | ---------- |
| `desktop-1440x900`     | 1440 × 900 |
| `laptop-1280x800`      | 1280 × 800 |
| `tablet-768x1024`      | 768 × 1024 |
| `mobile-390x844`       | 390 × 844  |
| `small-mobile-360x800` | 360 × 800  |

At 1280 and 1440 the content column has the same width (it has a maximum
width), so the laptop captures show the same layout with smaller margins. The
first screen was inspected at both sizes; the whole page at 1440.

## Pages and states inspected

File names follow `<page>-<viewport>-viewport.png` and
`<page>-<viewport>-full.png`.

| Page                                    | File prefix            | First screen at, 28 Dec | Whole page at, 28 Dec    | First screen at, 29 Dec | Whole page at, 29 Dec | Result |
| --------------------------------------- | ---------------------- | ----------------------- | ------------------------ | ----------------------- | --------------------- | ------ |
| Home                                    | `home`                 | all five                | 1440, 768, 390           | all five                | all five              | Pass   |
| Ferroline (sample, in development)      | `projects-ferroline`   | all five                | 1440, 768, 390           | all five                | all five              | Pass   |
| Loam (sample, maintenance)              | `projects-loam`        | all five                | 1440, 768, 390           | all five                | all five              | Pass   |
| Mossbank (sample, no development logs)  | `projects-mossbank`    | all five                | 1440, 768, 390           | all five                | all five              | Pass   |
| Persimmon (sample, archived repository) | `projects-persimmon`   | all five                | 1440, 768, 390           | all five                | all five              | Pass   |
| Tideglass (sample, no repository)       | `projects-tideglass`   | all five                | 1440, 768, 390           | all five                | all five              | Pass   |
| Privacy notice                          | `privacy`              | all five                | 1440, 768, 390           | all five                | all five              | Pass   |
| Email subscription notice               | `subscriptions`        | all five                | 1440, 768, 390           | all five                | all five              | Pass   |
| Stress fixture (test only, see below)   | `projects-stress-test` | all five                | 1440, 768 (reduced), 390 | all five                | all five              | Pass   |
| Page not found (added later, see below) | `404`                  | 1440, 768, 390, 360     | none                     | all five                | all five              | Pass   |

"Pass" means: opened as described, nothing found, and the automated checks
below passed. On 29 December the whole pages at 1440 and 1280 were looked at
at 55 % of their size, at 768 at 50 %, at 390 and 360 at 100 %.

States of the email form, all on the Ferroline page:

| State                                 | File                                    | Picture of                       | Viewport | Opened        | Result |
| ------------------------------------- | --------------------------------------- | -------------------------------- | -------- | ------------- | ------ |
| Empty form                            | in every project capture                | the page                         | all five | 28 and 29 Dec | Pass   |
| Success ("Check your inbox")          | `form-success-desktop.png`              | the form box only, 1185 × 395 px | 1440     | 28 and 29 Dec | Pass   |
| Address already on the list           | `form-already-subscribed-desktop.png`   | the form box only, 1185 × 395 px | 1440     | 28 and 29 Dec | Pass   |
| Too many sign-ups (rate limit)        | `form-rate-limited-desktop.png`         | the form box only, 1185 × 464 px | 1440     | 28 and 29 Dec | Pass   |
| Provider failure, form kept for retry | `form-provider-error-desktop.png`       | the form box only, 1185 × 464 px | 1440     | 28 and 29 Dec | Pass   |
| Provider failure on a phone           | `form-provider-error-mobile.png`        | the form box only, 335 × 816 px  | 390      | 28 and 29 Dec | Pass   |
| Status page without JavaScript        | `status-page-no-javascript-desktop.png` | the whole screen                 | 1440     | 28 and 29 Dec | Pass   |

The form states were captured at 1440 and 390 only, and the status page at
1440 only. These states were never captured as a picture and are covered by
automated tests only: the browser's own message for an empty or malformed
address, an address Buttondown refuses, a form posted too quickly, a page that
did not name its project, email not connected yet, email following paused, and
a post from another web site. The list with the test names is in
`INVENTORY.md`.

### The page for an address that does not exist

The "not found" page was added after the review above, when the site was run
in Cloudflare's local runtime and an unknown address turned out to return the
home page with status 200. On 28 December its first screens were inspected at
1440, 768, 390 and 360 px; the 1280 first screen and the whole-page captures
were saved but not opened. All of them were opened on 29 December. The
automated checks (no overflow, no console error, axe with WCAG 2.0 and 2.1
rules) pass for it.

`projects-stress-test` is not a sample project and is never built into the
site. It exists only to check the layout against a very long name, a long
tagline, long tags, a long repository name, a long unbroken address, fourteen
timeline entries and four screenshots. It is built only with
`GUILD_EXTRA_PROJECT_DIR=tests/fixtures` and was captured separately with
`--only /projects/stress-test/`. Its captures are kept here because several
of the problems below were only visible on that page.

## Automated results for the final captures

From `manifest.json` (56 entries: 50 page captures and 6 form states):

| Check                         | Result                            |
| ----------------------------- | --------------------------------- |
| Pages wider than the viewport | 0 of 50                           |
| Browser console errors        | 0                                 |
| Failed network requests       | 0                                 |
| Longest page                  | 10,007 px (stress fixture at 360) |

"Pages wider than the viewport" is measured element by element: every box and
every line of text is compared with the right edge of the page's layout area,
ignoring content inside boxes that clip or scroll. The simpler check
(`scrollWidth` minus `clientWidth`) was dropped because, in the headless
browser used here, the two differ by the scrollbar's width on every page, which
would hide an overflow of up to 15 px. A browser test injects a too-wide
element and checks that the measurement reports it.

On the code at the end of 28 December: lint passed, HTML validation passed,
47 unit tests passed, 84 browser tests passed (0 failed, 0 skipped). On the
final code, on 29 December: 54 unit tests and 84 browser tests passed. The
browser tests include an axe accessibility check (WCAG 2.0/2.1 A and AA) on
every page, with no critical or serious violation allowed.

## Problems found and fixed

### First round

These were found in the first capture and fixed before the second capture.

1. **Sideways scrolling on phones.** On the stress fixture, a long unbroken
   web address in a paragraph and a long tag pushed the page wider than the
   screen. Fix: long words and addresses may now break anywhere
   (`overflow-wrap: anywhere` on the body).
2. **A heading broke in the middle of a word.** "Timeline" was split into
   "Timeli" and "ne" on phones because the note next to it left too little
   room. Fix: on screens under 720 px the heading and its note are placed on
   separate lines, and the heading itself no longer shrinks.
3. **A slash was left at the start of a line.** In the line of facts above a
   project's name ("Developer tools / In development / on Guild since …") a
   wrap on phones left a "/" at the start of the next line. Fix: on screens
   under 560 px the facts are stacked and the slashes are not shown.
4. **The sample banner took too much of the first screen.** Its text was
   shortened to two short lines on phones.
5. **"sample page" looked like part of the project's description** in the
   home page list on phones. Fix: on phones the label is placed above the
   project name as a small caption.
6. **Release titles repeated the version number** ("v0.7.0 v0.7.0 Annotate").
   The sample releases now have descriptive titles and the version is shown
   once.
7. **The fifth language in a repository had no colour** on the language bar
   and legend. A fifth colour was added.
8. **"Follow by email" heading with a very long project name** did not fit.
   When the name is longer than 24 characters the heading says "Follow this
   project by email" instead.
9. **The visitor's address in the success message was not set apart.** It is
   now shown in bold.
10. **The status page shown without JavaScript had no Guild mark.** Added.

### Second round

These were found when I opened the second capture, and fixed in the final
capture.

11. **A separator dot was left at the end of a line.** The activity entry in
    the timeline reads "23 commits · 2 contributors · over 7 days". On phones
    it broke after the second dot, so the first line ended with "·". Seen on
    Ferroline, Loam, Mossbank and the stress fixture. Fix: the three counts
    now sit in a row with space between them and no dots, and each count
    stays on one line, so a wrap can only fall between whole counts.
12. **The same row had the browser's default list indentation** (40 px), so
    it did not line up with the title above it, and fixing problem 11 brought
    back the default bullets. Fix: the list is shown as a plain row, aligned
    with the title, with no bullets. It is still a list for screen readers.
13. **A slash was left at the end of a line on the notices.** At 360 px the
    line "Email subscription notice / draft, last updated …" broke after the
    slash. Fix: on screens under 720 px the document type and the draft note
    are placed on separate lines and the slash is not shown.
14. **The home page list could show the same fault** (category "/" status) with
    long names. The slash is now hidden on screens under 720 px.
15. **The footer year was typed into the templates** ("© 2026"), so it would
    have gone stale on 1 January. The build now fills the year in from the
    build date, and a test checks it.

A browser test now checks problems 11 to 14 at all five sizes, so they cannot
come back unnoticed: each count is on one line with no separator after it, no
count runs past the viewport, and the slashes are hidden under 720 px and
shown above it.

### Mistakes made while fixing, all caught before anything was committed

- While renaming a style class for problem 13 I renamed the rule that styles
  the "This is a draft" box instead of my new rule, which removed the box's
  border and background. An existing browser test failed (two elements
  matched a class name), and a check of the computed style in the browser
  showed the box unstyled. Restored, and the new line was given its own
  class name (`doc__draft`).
- After the fix for problem 12 I cropped the old screenshots before capturing
  again, which showed the old state. Captured again and re-checked.

## What I looked for on each page

- One clear title per page; headings in order.
- No sideways scrolling, nothing cut off at the right edge.
- Text wraps between words; no heading or number is split.
- No separator (·, /) left alone at the start or end of a line.
- Rows and cards line up on a common left edge.
- The sample banner is readable and does not cover most of the first screen.
- Empty states read as sentences ("No releases yet", "None yet", "There are
  no comments on … yet").
- The timeline distinguishes what the creator wrote from what GitHub
  provides (filled marker against ring, and the source named).
- The email form's label, field and button are visible and usable; the
  notice under the form names Buttondown and links to both notices.
- The success, already-subscribed, rate-limit and failure states each look
  different from each other and never say an address was saved when it was
  not.
- Status colours are never the only sign: each state also has text.

## Limits of this review

- **One browser engine.** Headless Chromium only. Firefox, Safari and real
  phones were not used. Font rendering and form controls differ on them.
- **One colour scheme.** The dark theme only. There is no light theme.
- **No real email.** The form's success and failure states were produced by a
  stand-in for Buttondown, not by Buttondown.
- **Reduced images.** The whole-page captures at 1440, 1280 and 768 were
  inspected at 50–55 % of their size and after palette reduction, which is
  enough to judge layout and spacing but not fine letter rendering. The whole
  pages at 390 and 360 were inspected at full size.
- **Several images on one sheet.** Most images were looked at on contact
  sheets, next to other sizes of the same page, not one image on a screen of
  its own.
- **Not every state has a picture.** The form states without a screenshot are
  listed in `INVENTORY.md`; they are covered by automated tests only.
- **One screen per state.** The form states were captured at 1440 and 390
  only, and the status page at 1440 only.
- **No user testing.** Nobody other than the development agent has looked at
  these pages. Whether a visitor understands the three facts (existence,
  activity, participation) or trusts the page is not something a screenshot can
  show.

## Files

- `manifest.json` — every capture of 28 December with its page, viewport, file
  names, overflow in pixels, page height, console errors and failed requests.
  It does not record the browser build, and it labels the status page's
  viewport "desktop-1440x800"; the picture is 1440 × 900.
- `INVENTORY.md` — one row per image file: page, viewport, kind, size, whether
  it was opened on each day and at what size, and the automated results.
- `recheck-2026-12-29.json` — the manifest of the second capture on 29 December,
  with the browser and the time of each capture.
- 100 page screenshots: `<page>-<viewport>-viewport.png` and
  `<page>-<viewport>-full.png` for 10 pages at 5 sizes (9 reviewed above and
  the not-found page).
- 6 form-state screenshots listed above.
