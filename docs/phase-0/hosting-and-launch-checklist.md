# Hosting and launch checklist

Phase 0 deliverable 8. Everything that has to be true before the validation
pages are shared with anyone outside the project. Work top to bottom. Tick a
line only when it has been checked, and note who checked it and when.

Nothing on this list has been done yet unless the box is ticked.

## 1. Decisions that everything else depends on

- [ ] Domain chosen and purchased (open question Q2). Until then the build uses
      the placeholder `https://guild.example`.
- [ ] Hosting chosen. The CI workflow already targets Cloudflare Pages for the
      first attempt's site. The restarted site under `phase0/` has no deploy
      configuration yet.
- [ ] Email provider chosen and account created (open question Q1).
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
      replaced with a real value.
- [ ] Both notices read by someone qualified to judge them.

## 3. Build and deploy

- [ ] `npm run lint`, `npm run test:unit:p0` and `npm run test:p0` pass on the
      commit being deployed.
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
- [ ] Double opt-in switched on at the provider.
- [ ] The subscription form posts to the real provider endpoint. The build
      currently refuses to run with a provider configured until the integration
      is written.
- [ ] Confirmation landing page and unsubscribe landing page exist.
- [ ] Manual end-to-end test recorded in a log entry: enter an address, receive
      the confirmation email, click the link, appear as active in the provider,
      submit the same address again and see no duplicate, unsubscribe and see
      the status change.
- [ ] Test emails received in at least two major mailbox providers.
- [ ] Bounce and complaint handling switched on, with thresholds set.
- [ ] Rate limiting or CAPTCHA on the subscription endpoint, or confirmed that
      the provider provides it.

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
