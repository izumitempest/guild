# Open questions

Things the spec does not settle, or where two parts of the spec pull in different
directions. Nothing here has been silently decided. "Interpretations" are the
assumptions we are working with until the product owner says otherwise.

Status values: `open` (needs an answer), `working assumption` (we picked
something and will change it if told to), `blocked` (cannot move without an
external account, credential or person).

## Questions for the product owner

### Q1. Which email provider does Phase 0 use?

Status: `answered 2026-12-28`. Buttondown.

The integration is built (decision 0003) and described in
`docs/phase-0/email-setup.md`. Two follow-up decisions need the real account
before they can be settled; see Q7 and Q8.

### Q2. What is the real public domain?

Status: `open`

The spec uses `guild.example` as a placeholder. The first attempt hard-coded
`https://guild.pages.dev` in every canonical URL and `og:url`. The restarted
build does not use either: without `SITE_URL` it leaves canonical and sharing
addresses out. Canonical URLs, Open Graph URLs, the sitemap, RSS feed URLs and
the unsubscribe links in emails all depend on the final domain, so this needs
an answer before anything is publicly shared. A preview can use the host's own
address.

### Q3. Does Phase 0 email need a custom sending domain before pages are shared?

Status: `open`

Spec §26.1–26.2 requires separate sending identities and SPF/DKIM/DMARC "before
public email delivery". Phase 0 asks real visitors for real addresses, so
arguably that applies to it too. A managed provider can send from its own
subdomain with no setup. The trade-off is deliverability and brand trust against
DNS work before anything is validated.

### Q4. What does "account deactivation" mean, compared with deletion?

Status: `open` (needed for Phase 1)

Spec §6.1 lists deactivation and deletion as separate features. §6.3 defines
deletion in detail (30-day recovery period and so on) but nothing in the spec
defines deactivation. Working assumption until answered: deactivation hides the
profile and projects and stops notifications, keeps the data, and is reversible
by logging in. Deletion runs the §6.3 process.

### Q5. How should system-triggered unpublishing be modelled next to the two publication states?

Status: `open` (needed for Phase 2)

Spec §8.5 defines two publication states, Draft and Published. Spec §10.9 then
requires the system to "suspend public project publication", "temporarily
restrict the public project page" and "unpublish the project" when a repository
goes private, becomes inaccessible or disappears. Those are not the owner's
Draft, and the owner has to be able to tell them apart. Working assumption: the
owner's publication state stays Draft/Published, and a separate
`restriction_reason` field records when the system has restricted a Published
project and why. The alternative is more values in `publication_status`, which
mixes owner intent with system action.

### Q6. Which privacy-respecting analytics tool does Phase 0 use?

Status: `open`

Spec §30.5 requires tracking page visits, estimated unique visitors and
referral sources for the five pages. Spec §15.3 rules out invasive
cross-site tracking. The first attempt's verification document mentions
Plausible, but nothing was configured. The choice decides what the privacy
notice says about visit counting and how the measurement worksheet is filled
in. Working requirement: no cookies, no cross-site tracking, no raw IP
addresses kept.

### Q7. Should the visitor's IP address be passed to Buttondown?

Status: `open` (needs the account to judge)

Buttondown's API docs recommend forwarding the visitor's IP address so their
abuse checks can judge sign-ups, and warn that repeated requests from one
server address may otherwise be blocked. Forwarding is off by default so that
visitor IPs are not passed on. Turn it on (`BUTTONDOWN_FORWARD_IP=1`) only if
sign-ups start being refused, and then add a line to the privacy notice.

Checked against Buttondown's API description on 2026-12-29: their sign-up
"firewall" can refuse a sign-up with the code `ip_address_spammy`. Since 29
December our endpoint reports such a refusal as "We could not sign you up"
(a failure on our side, with the code in our log) and never as a problem with
the visitor's address. If step 3 of the end-to-end test in `email-setup.md`
(the first real sign-up) ends in "We could not sign you up" and the hosting
log names `ip_address_spammy`, the account's firewall is refusing sign-ups
from the hosting address, and that is the moment to consider forwarding.

### Q8. What should happen when an address that already exists follows a second project?

Status: `open` (needs the account to test)

By default Buttondown refuses a subscriber who already exists, so the second
project is not recorded for that person. Buttondown's "add" behaviour merges the
new tag, but their docs say it can also reactivate someone who unsubscribed
unless the request is marked unconfirmed, and the exact behaviour is unclear.
The default (refuse) stays until steps 7 and 10 of the end-to-end test in
`docs/phase-0/email-setup.md` have been run.

Checked against Buttondown's API description on 2026-12-29: with `add`, an
address that had unsubscribed is subscribed again as a regular subscriber
unless the request also sends `type: "unactivated"`. Our endpoint does not
send that field, so `BUTTONDOWN_COLLISION=add` must stay off: with it on, a
person who unsubscribed could be signed up again by filling in a second form.
The option is kept in the code but the setup guide says not to use it.

### Q9. Where is creator material stored, given that the repository is public?

Status: `open` (decided by nobody yet; needed before the first real page)

The GitHub repository can be read without logging in (checked on
2026-12-28 and again on 2026-12-29). A page is built from a data file and
screenshots kept in the repository, so a creator's material would be public
from the first commit and would stay in the history after a removal. Options:
make the repository private; keep the site's data in a separate private
repository; or tell creators that the site is built in public and record
their agreement.

**Recommendation (2026-12-29): make the repository private before any creator
is approached.** It is one setting, it takes effect before any creator
material exists, and it also stops publishing the specification, the
development logs and the personal name and email address in the commit
history of `main`. The options and their costs are set out in
`docs/phase-0/creator-content-and-repository.md`. Nothing has been changed:
the visibility is the product owner's decision. Whatever is decided, three
rules apply: permission records and correspondence with creators are never
committed; a creator's page is published only after the creator approved the
draft in writing; and creators are told that anyone with the address of the
page can read it.

### Q10. How is the restarted site deployed for the launch: by Wrangler, or by a GitHub-connected Pages project?

Status: `open` (not needed for the preview)

For a preview, Wrangler run from `phase0/` works with the current layout
(`docs/phase-0/deployment.md`). A GitHub-connected Pages project looks for the
functions folder at the project's root, and ours is under `phase0/`. That
route needs either the folder moved or the project's root directory changed,
and the build command confirmed from there. The existing CI deploy job
deploys the first attempt's site and does not need to change for the preview.

## Interpretations we are working with

These are not conflicts. They are places where the spec could be read more than
one way, and we picked a reading. Correct us if the reading is wrong.

- **`Project.archived_at` (§23.4) refers to the creator's "Archived" status
  (§8.4), not to GitHub's archived flag.** The repository's archived status lives
  on the repository snapshot (§23.6 `archived_status`) and must never overwrite
  the creator's status.
- **Phase 0 pages may use clearly labelled sample content.** Spec §30.3 asks for
  five real projects from participating creators. The product owner's restart
  instructions allow labelled sample content for design testing until real
  projects are available. Sample pages are for design testing only and are not a
  substitute for the validation exit condition.
- **The three dimensions (existence, activity, participation) are shown
  separately on the project page.** The spec does not prescribe a layout for
  this, but §1.6 says they must never be treated as interchangeable, so the page
  design keeps them visually distinct: identity, an activity timeline, and
  audience sections.
