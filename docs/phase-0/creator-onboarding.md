# Creator onboarding

Status: **prepared, not used.** What happens to a creator from "yes" to
"your page is live", written so it can be sent to them and followed by the
product owner.

## What the creator is told at the start

- What the page is and who else will see it: a preview address, not publicised,
  kept out of search engines.
- What they have to do: fill in the intake form, send screenshots they are
  happy with, look at the page, talk to us once afterwards.
- What they get: a link to one page about their project, which they can change
  or remove at any time.
- What they do not get: a dashboard, an account, statistics about their
  visitors, or the email addresses of followers. There is nothing to log in
  to. Changes go through the product owner.

## Steps

| #   | Step                                                      | Who           | Done when                                      |
| --- | --------------------------------------------------------- | ------------- | ---------------------------------------------- |
| 1   | Outreach message answered with "yes"                      | creator       | the answer is written down in the plan         |
| 2   | Intake form and permission checklist sent                 | product owner | message sent on the date in the plan           |
| 3   | Form returned                                             | creator       | every field answered or left empty on purpose  |
| 4   | Permission recorded                                       | product owner | `creator-permission-checklist.md` filled in    |
| 5   | Page built from the form                                  | product owner | builds without errors; review checklist passed |
| 6   | Creator reviews the page                                  | creator       | written approval, with any corrections         |
| 7   | Page published on the preview address                     | product owner | date recorded on the permission checklist      |
| 8   | Creator told, with the address and how to ask for changes | product owner | message sent                                   |
| 9   | Creator uses the link (their choice)                      | creator       | noted in the measurement worksheet             |
| 10  | Interview after one or two weeks                          | both          | notes in `creator-interview-questions.md`      |

## The message with the draft page

Subject: Your Guild page is ready to look at

Hi [name],

Your page is at [address]. It is not listed anywhere yet and search engines
are told to leave it alone.

Please look through it. Everything on it came from your answers or from the
public repository, and nothing will be published until you tell me it is
right. If something is wrong or you would rather not show it, tell me and I
will change or remove it.

Reply with "approved" when you are happy with it, or with the changes you
want.

[your name]

## How a creator asks for a change afterwards

Any time, by email or message. Say what should change. The change is made, the
page is rebuilt and the creator is told when it is live. The request and the
change are recorded on the permission checklist.

## How a creator leaves

Say so, by any channel. The page is removed from the site and the data file is
deleted, within seven days. See `creator-permission-checklist.md` for what
happens to people who followed the project by email.

## What we do not do

- We do not add a project the creator has not approved.
- We do not contact the creator's users or followers, and we do not announce
  the page anywhere. Sharing is the creator's choice.

## One thing to settle before the first real page: the repository is public

A page is built from a data file and screenshots kept in the Guild repository,
and that repository can be read by anyone. So a creator's material becomes
public from the moment it is committed, even if the page itself is not linked
anywhere, and it stays readable in the repository's history after a removal.

Do not tell a creator that removal removes their material everywhere until
this has been decided. The options are: make the repository private; keep the
deployed site's data in a separate private repository; or tell creators
plainly that the site is built in public. This is a decision for the product
owner (see `creator-experiment-plan.md`).
