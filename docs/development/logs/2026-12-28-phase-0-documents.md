# 2026-12-28 — Interview questions, measurement worksheet, launch checklist

## Task

Phase 0, task 4. The last three documents from spec §30.2: creator interview
questions, a measurement worksheet, and a hosting and launch checklist. None of
them depended on a blocked decision, so they could be written now.

## What was written

- `docs/phase-0/creator-interview-questions.md`. The eleven questions from
  spec §30.6, split into the six that can be asked before a creator has a page
  and the five that only make sense after they have had it for a week or two.
  Each question has a note on what to listen for. There is guidance on running
  the interview without leading the person, and a notes template.
- `docs/phase-0/measurement-worksheet.md`. The eight metrics from spec §30.5
  with a definition, a way to measure and a place to record each one. Rules for
  keeping the numbers honest: confirmed subscriptions come from the provider's
  list, never from a page view; creator and founder visits are counted
  separately from outside visits. A weekly block to copy per project, the
  positive signals from §30.7, and what to look at if they do not appear.
- `docs/phase-0/hosting-and-launch-checklist.md`. Seven sections, all unticked:
  decisions, content, build and deploy, email, measurement, go or no-go, and the
  first 48 hours. It states plainly which things the code does not support yet,
  such as building a real (non-sample) project page or removing `noindex`.

## Choices made

- The documents say "not done" rather than describing an imagined launch. Every
  box in the checklist starts unticked.
- Where a document depends on a decision that has not been taken (the analytics
  tool, the email provider, the domain) it names the open question instead of
  guessing. The analytics tool question did not exist yet, so it was added to
  `OPEN-QUESTIONS.md` as Q6.
- The documents live in `docs/phase-0/`, next to the first attempt's
  `subscription-verification.md`. That older file describes the first attempt's
  Buttondown approach and is left as it is until that attempt is retired.

## Commands run

No code changed in this task. `npm run lint` was run because Prettier checks
Markdown files, and it passed.

## Still incomplete

- Everything in the checklist. In particular the build cannot yet produce a
  real project page (it refuses `sample: false`) and always emits `noindex`.
  That work belongs to the launch task once real projects exist.
