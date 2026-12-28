# Hosting and launch checklist

Phase 0 deliverable 8. Everything that has to be true before the validation
pages are shared with anyone outside the project. Work top to bottom. Tick a
line only when it has been checked, and note who checked it and when.

Nothing on this list has been done yet unless the box is ticked.

## 1. Decisions that everything else depends on

- [ ] Domain chosen and purchased (open question Q2). Until then the build
      leaves the canonical and sharing addresses out (`SITE_URL` not set) and
      the preview lives on the host's own address.
- [ ] Hosting chosen for the launch. Cloudflare Pages is prepared for a preview
      (`deployment.md`). Not decided: whether the launch site is deployed by
      Wrangler or by a GitHub-connected Pages project, which needs the email
      endpoint's folder moved or the project's root directory changed.
- [ ] Email account created. The provider is chosen (Buttondown, decision
      0003); the account does not exist yet.
- [ ] Analytics tool chosen (open question Q6). It must work without cookies or
      cross-site tracking.
- [ ] Name of the operator and a contact address for the privacy notice.
- [ ] Which site CI deploys switched from the first attempt to the restarted
      site, and the first attempt retired (decision 0001).

## 2. Content

- [ ] Five real projects confirmed, one per page, with a creator who has agreed
      in writing to have the project shown. Record for each: creator, project,
      repository link, date of agreement, what material may be shown.
- [ ] Each real project has a data file that replaces its sample file. No
      numbers, dates or quotes are carried over from the sample.
- [ ] Screenshots supplied by each creator, or the placeholder frames removed.
- [ ] Sample banners removed from real pages. The build currently refuses any
      project that is not marked `sample: true`, and adds `noindex` to every
      page. Both must change before launch, and the change must be tested.
- [ ] Social preview cards regenerated for the real projects.
- [ ] Every "to be confirmed" item in the privacy and subscription notices
      replaced with a real value. The list is in
      `privacy-and-launch-preparation.md`.
- [ ] Both notices read by someone qualified to judge them.

## 3. Build and deploy

- [ ] `npm run lint` and `npm run check:p0` pass on the commit being deployed.
      `check:p0` builds, validates the HTML and runs the unit and browser tests.
- [ ] Preview deployed with the steps in `deployment.md`, and the checks at the
      end of that document recorded in a log entry.
- [ ] Build run with `SITE_URL` set to the real domain, so canonical and Open
      Graph URLs are correct.
- [ ] Site deployed and opened in a browser from the real domain.
- [ ] Open Graph tags checked with a real share preview, and the preview cards
      load from the real domain.
- [ ] Pages checked on a phone over a mobile connection.
- [ ] `X-Robots-Tag` header removed from real pages, kept on anything still
      marked as a sample.

## 4. Email

From spec §26.

- [ ] Sender domain set up with SPF, DKIM and DMARC records.
- [ ] Transactional email (confirmation, unsubscribe) and project-update email
      sent from separate identities or subdomains.
- [ ] Double opt-in confirmed in the Buttondown account. Buttondown's
      documentation says it is required for every newsletter; confirm it in the
      account settings once it exists.
- [ ] The subscription form run against the real Buttondown account. The
      integration is written and tested against a stand-in for Buttondown. It
      has not been run against the real service.
- [ ] The pages the confirmation link and the unsubscribe link land on are
      recorded. Buttondown provides them; record their addresses.
- [ ] Manual end-to-end test recorded in a log entry: enter an address, receive
      the confirmation email, click the link, appear as active in the provider,
      submit the same address again and see no duplicate, unsubscribe and see
      the status change.
- [ ] Test emails received in at least two major mailbox providers.
- [ ] Bounce and complaint handling switched on, with thresholds set.
- [ ] Abuse protection reviewed after the first real sign-ups. The endpoint has
      a hidden field, a minimum time on page and a same-site check, and no
      CAPTCHA. Add Cloudflare Turnstile in front of the form if abuse happens.

## 5. Measurement

- [ ] Analytics tool installed on every page and verified to record a visit.
- [ ] Method for separating creator and founder visits chosen and tested
      (see the measurement worksheet).
- [ ] Share links created for each creator.
- [ ] Measurement worksheet copied for each project.

## 6. Go or no-go

- [ ] Every box above ticked, or the unticked ones written down and accepted by
      the product owner.
- [ ] Launch recorded in `docs/development/CHANGELOG.md` with the date, the
      commit and the domain.

## 7. First 48 hours after launch

- [ ] Visits are being recorded.
- [ ] No errors in the hosting provider's logs.
- [ ] Confirmation emails are arriving.
- [ ] Any problem and its fix written to the development log.
