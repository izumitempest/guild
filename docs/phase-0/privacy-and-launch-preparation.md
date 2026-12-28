# Privacy and launch preparation

Status: **review done, nothing decided.** Both notices are drafts. They say
true things about how the site works and mark every open decision with "to be
confirmed". Nothing in this document fills in an open decision: the operator's
identity, contact address, domain, company details and legal commitments are
yours to provide.

This is not legal advice. It lists what is missing and what a lawyer should
look at.

## What the notices cover today

| Notice                    | Where made                                  | What it states as fact                                                                                                                                                                                                                             |
| ------------------------- | ------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Privacy notice            | `phase0/templates/pages/privacy.html`       | What is collected (email addresses given to follow a project, visit counts, hosting logs); what is not collected (cookies set by us, advertising trackers, accounts); who else sees it (Buttondown, the host); choices and rights; how to complain |
| Email subscription notice | `phase0/templates/pages/subscriptions.html` | What is signed up for; the confirmation-first flow; no account; what Buttondown stores; who sees addresses; unsubscribing                                                                                                                          |

Every page links to both in its footer, and the email form links to both in the
text under the field. Both are marked as drafts on the page itself, with a
box at the top of the text that says so.

## Information still missing

Each item is marked "to be confirmed" in the notice until you provide it.

| #   | Missing                                                       | Appears in                                                 | Who provides it                              |
| --- | ------------------------------------------------------------- | ---------------------------------------------------------- | -------------------------------------------- |
| 1   | Who runs the site (a person or a company, and its name)       | Privacy, "Who runs this site"                              | You                                          |
| 2   | A contact address for privacy questions                       | Privacy, "Who runs this site"                              | You                                          |
| 3   | The measurement tool and its behaviour                        | Privacy, "Visit counts"                                    | You, after choosing (open question Q6)       |
| 4   | How long visit counts are kept                                | Privacy, "How long we keep information"                    | You and the tool's settings                  |
| 5   | The hosting company                                           | Privacy, "Hosting logs"                                    | Decided by the deployment (`deployment.md`)  |
| 6   | How long the host keeps request logs                          | Privacy, "Hosting logs" and "How long we keep information" | The host's policy; read it and write it down |
| 7   | The legal reason for sending project emails, per region       | Privacy, "Why we use this information"                     | A lawyer                                     |
| 8   | The most emails a project may send in a month                 | Subscription notice, "How often you hear from us"          | You                                          |
| 9   | The site's domain                                             | Not in the notices (they do not name one)                  | You (open question Q2)                       |
| 10  | Whether the visitor's network address is passed to Buttondown | Subscription notice says it is off                         | You (off by default)                         |

Resolved from a public source this session: whether Buttondown keeps network
addresses. Its privacy policy (last updated 1 April 2026,
https://buttondown.com/legal/privacy) says it collects IP addresses mainly to
keep the service secure and running and for its own reporting, and keeps
personal information only as long as those purposes need, without giving a
fixed period. The subscription notice now says so and links to the policy.

## What a lawyer should review

1. **The legal reason for the emails** (item 7). The notice says the emails
   are sent because the visitor asked and then confirmed. Whether that is
   "consent" in every region where Guild has visitors, and whether the
   wording has to name a law, is a legal question.
2. **The record of consent.** Buttondown's double opt-in produces a record
   (address, date of confirmation). Check that this is enough for the regions
   you care about.
3. **Who is responsible for what.** Buttondown sends the mail and stores the
   addresses; Guild decides what is sent and why. Buttondown offers a Data
   Processing Agreement; check whether you need to accept it and what it
   obliges you to do.
4. **The host's logs.** The host records network addresses. Whether the
   notice's description is enough depends on the host and the region.
5. **The rights section.** It describes rights that exist in some regions and
   not others. Check the wording for where your visitors are.
6. **Minimum age.** The notices say nothing about age. Decide whether a
   minimum age is needed and say so.
7. **The "does not" list.** The notice promises no cookies set by us, no
   advertising trackers, no accounts and no fonts loaded from another
   company. Each must stay true: the measurement tool you choose has to
   respect it (open question Q6).
8. **The creator pages.** A real page shows a person's name, link and
   biography. The notice does not mention this yet. Add a section before the
   first real page goes up.
9. **The contact details and the identity of the operator** (items 1 and 2).
   Many places require them.

## Order of work before anything is shared outside the project

1. You provide items 1, 2 and 8. They are plain decisions and nothing else
   depends on a lawyer for them.
2. Choose the measurement tool (Q6) and fill in items 3 and 4.
3. Deploy the preview (`deployment.md`), then fill in items 5 and 6 from the
   host's own policy.
4. Ask a lawyer to review the two notices with the list above. Record the
   outcome in the development log.
5. Replace every "to be confirmed" with the decided value, update the "last
   updated" date on both notices, and remove the draft banner only when every
   item is filled.

Until then the notices stay as they are: honest about what is known, and clear
about what is not.

## Before a public launch

`hosting-and-launch-checklist.md` has the full list. The items that concern
privacy and the notices:

- [ ] Every "to be confirmed" replaced.
- [ ] Both notices reviewed by someone qualified.
- [ ] A section about creator pages added.
- [ ] The notice matches what the site actually does (measurement tool,
      host, forwarding of network addresses).
- [ ] The domain decided and set with `SITE_URL`.
