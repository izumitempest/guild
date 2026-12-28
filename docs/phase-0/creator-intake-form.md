# Creator intake form

Status: **blank template. Not sent to anyone.** Send this to a creator after
they have said yes. They fill it in and send it back; nothing on their page
comes from anywhere else unless they have seen it and agreed (repository facts
are the exception, see part C).

Send it as plain text they can answer in an email. Say that leaving a field
empty is fine: an empty field means that part of the page says so, not that we
fill it in.

---

## Part A: About you

These appear on the page only if you fill them in.

| Field                | What to write                                                                            |
| -------------------- | ---------------------------------------------------------------------------------------- |
| Name or handle       | How you want to be named on the page                                                     |
| Link (optional)      | One address: your site, GitHub profile or elsewhere                                      |
| About you (optional) | Two or three sentences in your own words                                                 |
| Quote (optional)     | One or two sentences from you about the project, shown in quotation marks with your name |

## Part B: About the project

| Field                    | What to write                                                                                                             |
| ------------------------ | ------------------------------------------------------------------------------------------------------------------------- |
| Name                     | As it should appear. Plain text.                                                                                          |
| One-line description     | What it is, in one sentence, without slogans.                                                                             |
| Description              | Two or three short paragraphs: what problem it solves, for whom, and what makes it different.                             |
| What it does             | Three to six short lines, each one thing the project does.                                                                |
| Website (optional)       | The full address, starting with `https://`.                                                                               |
| Documentation (optional) | The full address, starting with `https://`.                                                                               |
| Repository (optional)    | The GitHub address of the repository, if there is one and it is public.                                                   |
| Technology tags          | Up to five: languages, frameworks or tools a visitor should know about.                                                   |
| Category                 | The kind of project, in a few words (for example developer tools, library, mobile application, game).                     |
| Status                   | One of: planning, in development, active, maintenance, completed, archived. It describes the project, not the repository. |
| First public date        | When the project first became public: first release, first announcement or first commit in the open.                      |
| Started                  | When work on it started, if you want that shown.                                                                          |

## Part C: History

**Written by you** (these make the page yours; three to ten is plenty):

| Date       | Kind                                       | Title | Optional: one or two sentences | Optional: link |
| ---------- | ------------------------------------------ | ----- | ------------------------------ | -------------- |
| YYYY-MM-DD | development log / milestone / announcement |       |                                |                |

- A development log is a short note about work you did.
- A milestone is a moment: first release, a decision, a number you are proud of
  (only if you want it shown and it is true).
- An announcement is news.

**From the repository** (we copy these from the public repository and show
them to you to check): releases, when the repository was last active, the
languages used, and the number of stars, forks and contributors. If you would
rather not show one of these, say so.

## Part D: Screenshots

Up to four. Each one needs:

| File | Caption (one line, what the viewer is looking at) | May it be shown on the page? |
| ---- | ------------------------------------------------- | ---------------------------- |
|      |                                                   | yes / no                     |

Please only send images you made yourself and that show no personal
information: no email addresses, tokens, real names in a database, or private
conversations.

## Part E: Your agreement

Please answer each line.

| Question                                                                | Answer       |
| ----------------------------------------------------------------------- | ------------ |
| I agree to my name or handle being shown on the page                    | yes / no     |
| I agree to my link being shown on the page                              | yes / no     |
| I agree to the text I wrote being shown on the page                     | yes / no     |
| I agree to the repository facts being copied from the public repository | yes / no     |
| I agree to each screenshot I marked "yes" being shown                   | yes / no     |
| I would like to see and approve the page before it goes up              | yes (always) |
| I know I can ask for a change or removal at any time                    | yes          |

Date: __________ Sent by (email or account): __________

---

## For the person building the page

- Enter the answers into a new file `phase0/data/projects/<slug>.json`. The
  field names in the build are listed in `phase0/scripts/lib/data.mjs`.
- The build currently refuses any project that is not a sample. Building a real
  page needs the change described in `creator-experiment-plan.md`.
- Copy the "Your agreement" answers into `creator-permission-checklist.md`.
- Then work through `project-page-review-checklist.md`.
