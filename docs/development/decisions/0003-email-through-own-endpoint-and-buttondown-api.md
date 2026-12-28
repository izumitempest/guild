# 0003. Email subscriptions through our own endpoint, using Buttondown's API

Date: 2026-12-28

## Context

The product owner chose Buttondown for the Phase 0 email experiment. Buttondown
offers two ways to take subscribers:

1. **An embedded form** whose action posts straight from the visitor's browser
   to Buttondown. Buttondown's docs say it must stay a normal HTML form and must
   not be sent with JavaScript, because their reply can require a CAPTCHA or
   show a validation error. There is no documented way to send the visitor to
   one of our pages afterwards.
2. **An API** that creates a subscriber. New subscribers are "unactivated" until
   they click the confirmation email, which is the double opt-in. The default
   limit is 100 API requests per day.

Spec §30.4 allows "a managed double-opt-in provider or a minimal serverless
endpoint", and wants the page to display a successful subscription state. The
product owner asked for proper success and failure states, validation, error
handling and a form that is not left permanently disabled.

## Decision

The form posts to our own endpoint, `/api/subscribe`, which validates the input
and calls Buttondown's API. The same endpoint file runs as a Cloudflare Pages
Function and under a small Node adapter, so the hosting choice is open. The
double opt-in itself stays with Buttondown and cannot be bypassed from our side.

The embedded form was not used, because with it the visitor leaves our site and
the success and error states are Buttondown's, not ours.

## Alternatives considered

- **Buttondown's embedded or iframe form.** No server code and no API key, and
  Buttondown handles abuse protection. Rejected because the visitor leaves the
  page, we cannot show our own states, and we could not record which project
  the person followed without relying on tags alone.
- **Storing subscribers ourselves.** Rejected. The spec wants a provider for
  Phase 0, and storing addresses means taking on security, unsubscribes,
  bounces and deliverability before the idea is validated.

## Consequences

- Success, "already subscribed", validation errors, "not connected yet", rate
  limits and provider failures each have a clear message, with and without
  JavaScript.
- The project, the page address and any campaign parameters are recorded with
  the subscriber, which gives per-project counts and referral information for
  the measurement worksheet.
- The API key lives only in the hosting dashboard.
- The integration is limited by Buttondown's API: a daily request limit, and
  tag creation that may need a paid plan. The endpoint handles both.
- Decisions that need the real account before they can be settled (one address
  following several projects, forwarding visitor IPs) are listed in
  `docs/phase-0/email-setup.md`.
- Nothing can be confirmed about real email delivery until the account exists
  and the end-to-end test in that document has been run and recorded.
