# Subscription flow verification

Phase 0 email capture uses Buttondown's standard embedded form: the browser posts
directly to Buttondown, which owns double opt-in, unsubscribe, and the subscriber
record. There is no Guild backend in Phase 0, so no email data transits Guild.

## What automated tests cover

`tests/subscribe.spec.js` (runs in CI, no Buttondown account required):

1. Form structure: `method="post"`, the documented `embed=1` and per-project `tag`
   fields, native submission with no JavaScript interception.
2. Browser validation: an empty address is rejected; a valid address is accepted.
3. Submission handling: the POST request to Buttondown's endpoint is intercepted
   (the request is never actually sent) and the captured payload is verified,
   including with JavaScript disabled to prove the submission is native.

## What automated tests cannot cover

The real provider flow. The following must be executed manually once a Buttondown
account exists, and the result recorded in the Phase 0 completion report.

### Preconditions

- Buttondown account created (free tier sufficient for the pilot).
- The placeholder username in the form action
  (`REPLACE_WITH_BUTTONDOWN_USER`) replaced with the real Buttondown username.
- Double opt-in enabled in Buttondown (Settings → Emails → "Require
  confirmation").
- Confirmation redirect set to `https://<deployed-host>/subscribed/` and
  unsubscribe landing set to `https://<deployed-host>/unsubscribed/` (these
  pages ship with the wiring milestone).

### Manual double opt-in test

1. Open the deployed project page in a browser with developer tools on the
   Network tab.
2. Enter a fresh address you control and submit.
3. Confirm in the Network tab that the request goes to
   `buttondown.com/api/emails/embed-subscribe/<username>` with `embed=1` and
   `tag=guild-phase0-ferroline`, and that the browser opens Buttondown's
   confirmation-delivered view (the `target="_blank"` popup).
4. In the inbox, open the confirmation email and click the confirmation link.
5. Confirm Buttondown shows the subscriber as active and tagged
   `guild-phase0-ferroline`, and that the browser lands on the `/subscribed/`
   page.
6. Submit the same address again: Buttondown must not create a duplicate.
7. Click unsubscribe in a later email; confirm the subscriber becomes inactive
   and lands on `/unsubscribed/`.

### Data ownership check

- Confirmed subscription counts come from Buttondown's subscriber list, never
  from the landing-page visit. A page view of `/subscribed/` is tracked
  separately in Plausible (as `Subscribe Confirmed` proxy) and must not be
  reported as a verified subscription on its own.
- Project owners must never see subscriber email addresses; only Buttondown
  aggregates are reported.

## Recording

The manual run, the date, the tester, and the outcome are appended to the Phase 0
completion report. Until that entry exists, the provider flow is _configured but
unverified_, not "done".
