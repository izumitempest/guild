# Creator experiment: plan

Status: **prepared, not started.** No creator has been contacted. Nothing in
the documents listed here has been filled in with a real person's details. The
five projects on the site are samples.

Phase 0 stays open until real creators have used real pages and the result has
been written down (spec §30). This plan is how that happens. The product owner
carries it out; nothing here contacts anyone on their behalf.

## The order

| Step | What happens                                                                  | Document                                                    |
| ---- | ----------------------------------------------------------------------------- | ----------------------------------------------------------- |
| 1    | Choose five candidate creators                                                | "Who to ask" below                                          |
| 2    | Send each one the outreach message, in your own words                         | `creator-outreach-message.md`                               |
| 3    | When someone says yes: send them the intake form and the permission checklist | `creator-intake-form.md`, `creator-permission-checklist.md` |
| 4    | Build their page from what they sent; record the permission                   | `project-page-review-checklist.md`                          |
| 5    | The creator reviews their page and signs it off                               | `project-page-review-checklist.md`                          |
| 6    | Page goes live on the preview address; the creator is told                    | `creator-onboarding.md`                                     |
| 7    | Interview, about two weeks after the page is live                             | `creator-interview-questions.md`                            |
| 8    | Write the numbers down every week                                             | `measurement-worksheet.md`                                  |

Five pages is the target. One real page that a creator has reviewed and shared
is worth more than five that were built without them.

## Rules

- Every fact on a real page comes from the creator or from their public
  repository, and the creator has seen it before it is published.
- Permission is written down per item (name, biography, each screenshot, each
  quotation) with the date and the channel. "They said it was fine on a call"
  is not enough on its own; write it down and confirm it in a message.
- A creator can withdraw at any time. Their page is removed or corrected, and
  the removal is recorded.
- No testimonials, usage numbers, user counts or quotes are written by us. If a
  creator says something worth quoting, the quote is theirs and they agree to
  it being used.
- Creators never see the email addresses of the people who follow their
  project. They see a count, if anything.
- Nothing is published to search engines during the experiment (every page is
  `noindex`).

## Who to ask

People who: have shipped something they are willing to show; write about their
work sometimes, or would like to; and are not counting on Guild for anything
yet. A mix is more useful than five similar projects: at least one project
without a public repository, one that is finished or in maintenance, and one
that is early.

Write the candidates here. Do not add anyone who has not been told what the
experiment is.

| #   | Creator | Project | Why this one | Asked on | Answer |
| --- | ------- | ------- | ------------ | -------- | ------ |
| 1   |         |         |              |          |        |
| 2   |         |         |              |          |        |
| 3   |         |         |              |          |        |
| 4   |         |         |              |          |        |
| 5   |         |         |              |          |        |

## Work that must be done before the first real page

- The build refuses any project that is not marked as a sample. It needs a
  way to build a real page: no "sample" banner, and `noindex` kept until the
  launch decision.
- The privacy notice still has "to be confirmed" items, including who runs the
  site. A creator is asked to trust the page with their name and work; the
  notice should be complete first.
- Email following must have been tested end to end with the real Buttondown
  account, because a real page invites real people to sign up.
- The preview must be deployed (`deployment.md`), so the creator can look at
  their page.
- **Decide where creator material is stored.** The Guild repository on GitHub
  is public: it can be read without logging in (checked on 28 December 2026).
  A creator's data file and screenshots would be public from the first commit
  and would remain in the history after a removal. Either make the repository
  private, keep the site's data in a separate private repository, or tell
  creators that the site is built in public and record their agreement.

Each of these is on `hosting-and-launch-checklist.md`.
