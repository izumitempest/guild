# Measurement worksheet

Phase 0 deliverable 7. What to measure during validation, how to measure it,
and where to write it down. The metrics come from spec §30.5 and the signals
from §30.7.

Status: the analytics tool is not chosen yet (open question Q6). Until it is,
the "How" column describes what the tool must be able to do.

## Rules for the numbers

- A confirmed subscription is one the subscriber has clicked a confirmation
  link for. Counts come from the email provider's subscriber list, never from
  visits to a "you are subscribed" page.
- Visits by the founders and by the creators themselves are counted separately
  from outside visits. Report both. Never add them together.
- Repository stars, commits and watchers are not validation numbers. They say
  nothing about whether a Guild page is valued.
- Write down the source of every number and the date it was taken.

## Metrics

| Metric                    | Definition                                                                    | How                                                                                    | Written where                    |
| ------------------------- | ----------------------------------------------------------------------------- | -------------------------------------------------------------------------------------- | -------------------------------- |
| Page visits               | Visits to a project page                                                      | Analytics tool (Q6). Exclude known self-visits.                                        | Weekly table below               |
| Estimated unique visitors | Distinct visitors in the period, as estimated by the tool                     | Analytics tool. Say "estimated" whenever this is reported.                             | Weekly table below               |
| Referral sources          | Where visits came from: GitHub, X, Reddit, a personal site, direct, other     | Analytics tool, from the referrer and UTM parameters                                   | Weekly table below               |
| Creator sharing           | Whether the creator shared their page, where, and how often                   | Creator tells us (interview question 7) and share links tagged per creator (see below) | Interview notes and weekly table |
| Email form submissions    | Addresses Buttondown accepted from the form                                   | Buttondown's subscriber list: every subscriber, including those still "unactivated"    | Weekly table below               |
| Confirmed subscriptions   | Subscribers who clicked the confirmation link                                 | Buttondown's subscriber list: subscribers in the regular (active) state                | Weekly table below               |
| Subscription conversion   | Confirmed subscriptions divided by estimated unique visitors, as a percentage | Calculated from the two rows above                                                     | Weekly table below               |
| Creator feedback          | What creators said, in their words                                            | Interview notes                                                                        | `creator-interview-questions.md` |

Buttondown is the email provider (decision 0003). Each subscriber is tagged
`project-<slug>` and carries the page address and any campaign parameters of
the page they signed up from, so a sign-up can be traced to a project and to a
shared link. Creating tags may need a paid plan; without tags, the project is
still recorded on each subscriber as `guild_project`. Submissions that were
refused (invalid address, bot check, rate limit) never reach Buttondown and are
not counted anywhere; the hosting logs hold the reason codes without addresses.

## Separating creators' visits from outside visits

Two practical methods. The analytics tool decides which is possible.

1. **Tagged links.** Give each creator their own link to share, with a UTM
   parameter naming them, for example
   `https://<domain>/projects/<slug>/?utm_source=<handle>&utm_medium=share`.
   Visits that arrive through that link are "creator-shared" visits. Visits the
   creator makes themselves are marked by asking the creator to use a second
   link with `utm_source=self`, or by excluding their visits in the tool.
2. **Exclude in the tool.** Most privacy-respecting tools can ignore a visitor
   who sets a cookie or local flag through an opt-out page. This is less
   reliable because it depends on the creator doing it once on every device.

Report three numbers per page per week: outside visits, creator visits, founder
visits.

## Weekly worksheet

Copy this block once per project per week.

```
Project:            <slug>
Week starting:      <YYYY-MM-DD>
Numbers taken on:   <YYYY-MM-DD>, from <tool>

Visits
  Outside visitors (estimated unique):
  Visits from the creator's share link:
  Creator's own visits:
  Founders' visits:

Referral sources (visits)
  GitHub:
  X:
  Reddit:
  Personal site:
  Direct:
  Other:

Email
  Form submissions:
  Confirmed subscriptions:
  Unsubscribes this week:
  Conversion (confirmed / outside unique visitors):

Creator
  Shared the page this week?       yes / no
  Where:
  Said what (one line, their words):

Notes, surprises, things to check
```

## Interview summary

One row per creator interview.

| Date | Creator | Has had a page for | Shared it? | Anyone subscribed or asked? | Would keep using without a reminder? | Interview notes |
| ---- | ------- | ------------------ | ---------- | --------------------------- | ------------------------------------ | --------------- |
|      |         |                    |            |                             |                                      |                 |

## Positive signals to look for

From spec §30.7. These are direction indicators from a small experiment, not
proof.

- [ ] At least three of five creators voluntarily share their pages.
- [ ] Visitors outside the founders' immediate network submit genuine,
      confirmed email subscriptions.
- [ ] Creators identify concrete value in having a dedicated project page.
- [ ] Pages provide useful information without requiring registration.
- [ ] Some visitors demonstrate interest in returning.

## If the signals do not appear

From spec §30.8.

| What happened                                     | What it may mean                                                      | What to look at next                                    |
| ------------------------------------------------- | --------------------------------------------------------------------- | ------------------------------------------------------- |
| Creators do not share the pages                   | The page is not worth sharing                                         | Project presentation and the value proposition          |
| Visitors arrive but do not subscribe              | Curiosity, but no reason to stay in touch                             | The follow offer and the value of project updates       |
| Creators like the page but will not maintain it   | Guild may be a project-publishing service more than a social platform | Whether to drop the social parts from the first release |
| No meaningful interest after reasonable iteration | The initial product idea needs rethinking                             | Reconsider the wedge before building the backend        |
