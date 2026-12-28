# Email subscriptions: exact setup and the real-world test

Status: **built and tested against a stand-in for Buttondown. It has not been
run against a real Buttondown account.** No confirmation email has ever been
sent from this site. Do not describe email following as working until the test
at the end of this document has been run with a real address and the result
has been written to a log entry.

On 29 December 2026 the integration was checked field by field against
Buttondown's published API description and documentation (sources at the
end). Three corrections came out of it and are in the code:

- A sign-up that Buttondown refuses for a reason other than the address
  (their sign-up firewall, a blocked address, a wrong tag) is now reported as
  "We could not sign you up", with the reason in the hosting log. Before, it
  was reported as "That address does not look right".
- Buttondown's daily limit of 100 sign-ups comes back as a 400, not a 429. It
  is now recognised and reported as "Too many sign-ups right now".
- A `SITE_URL` that differs from the address being served no longer causes
  every sign-up to be refused as if it came from another web site.

## How it works

1. The visitor types an address on a project page and presses "Follow by
   email".
2. The form posts to Guild's own endpoint, `POST /api/subscribe`
   (`phase0/functions/api/subscribe.js`). With JavaScript the status appears
   under the form; without it the visitor gets a status page.
3. The endpoint checks the address and the project, applies two bot checks,
   and asks Buttondown to create the subscriber.
4. Buttondown keeps the subscriber **unactivated** (its word for "pending
   double opt-in confirmation") and emails a confirmation link. Buttondown
   requires double opt-in for every newsletter by default. Nothing in Guild's
   code can skip it.
5. Only when the visitor clicks that link does Buttondown make them a regular
   subscriber.

Every email Buttondown sends for Guild carries an unsubscribe link. Guild does
not build its own unsubscribe, because a form on the site would let anyone
unsubscribe anyone else.

## Step 1: in Buttondown

| What                     | Where               | What to do                                                                                                                                                                                     |
| ------------------------ | ------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Account and newsletter   | buttondown.com      | Create the account and one newsletter. All Phase 0 subscribers go into it.                                                                                                                     |
| API key                  | **API → Keys**      | Create a key for the website and give it a label such as "Guild website sign-ups". If the dashboard lets you limit what a key may do, allow only creating subscribers. Copy it once.           |
| Double opt-in            | nothing to change   | Required by default for all newsletters. Do not ask Buttondown to switch it off.                                                                                                               |
| Newsletter name and text | newsletter settings | These are what the confirmation email shows. Read the first confirmation email in the test below and change them if it reads wrong.                                                            |
| Tags                     | depends on the plan | Creating a tag that does not exist yet needs a plan that includes tags (Basic or higher). Without that, the endpoint retries without the tag and still records the project for the subscriber. |
| Daily limit              | nothing to change   | Buttondown allows 100 subscriber creations per day per newsletter.                                                                                                                             |

Treat the API key like a password. It goes into the hosting settings, never
into the repository, a document or a log.

## Step 2: check the key before touching the site

Run this in a terminal, pasting the key when asked (the command reads it
without showing it):

```sh
read -rs BUTTONDOWN_API_KEY && curl -s -o /dev/null -w "HTTP %{http_code}\n" \
  -H "Authorization: Token $BUTTONDOWN_API_KEY" \
  https://api.buttondown.com/v1/accounts/me
```

| Result     | Meaning                                                                                                                                                                |
| ---------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `HTTP 200` | The key works. Continue.                                                                                                                                               |
| `HTTP 401` | The key is wrong or was pasted incompletely. Buttondown's answer is `{"code":"authentication_invalid", …}`. Checked on 29 December 2026 with a deliberately wrong key. |

The word `Token` and the space after it are part of the header.

## Step 3: settings on the host

Set these in the hosting dashboard, or as environment variables for the Node
adapter (`deployment.md` describes both).

| Variable                | Required    | Value and effect                                                                                                                                                                                                                                                 |
| ----------------------- | ----------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `BUTTONDOWN_API_KEY`    | **Yes**     | The key from step 1. Without it the form answers "Email following is not connected yet" and sends nothing.                                                                                                                                                       |
| `SITE_URL`              | Recommended | The full public address of the site, with no trailing slash, for example `https://guild-preview.pages.dev`. Used for the "back to the project" link on status pages and for canonical addresses in the built pages. Set it to the address visitors actually use. |
| `BUTTONDOWN_TAGS`       | No          | Unset: each subscriber is tagged `project-<name>`. `0`: no tag is sent.                                                                                                                                                                                          |
| `BUTTONDOWN_FORWARD_IP` | No          | Unset: the visitor's network address is not passed on. `1`: it is passed to Buttondown, which uses it to judge sign-ups. If you turn this on, add a sentence to the privacy notice.                                                                              |
| `BUTTONDOWN_COLLISION`  | No          | Unset: an address that already exists is refused, and the visitor sees "Already on the list". Do not set this to `add` before reading "One address following several projects" below.                                                                            |

After changing a setting on Cloudflare Pages, make a new deployment if the
dashboard says the change applies to new deployments only.

## What the endpoint does, fixed in code

These are not settings. They are listed so the behaviour can be checked.

| Rule                                  | Behaviour                                                                                                                                           |
| ------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------- |
| Address and method                    | `POST /api/subscribe`. Any other method gets 405.                                                                                                   |
| Body size                             | At most 4096 bytes. Larger: 413.                                                                                                                    |
| Address check                         | Must contain `@` and a dot, at most 254 characters. Checked in the browser and again on the server.                                                 |
| Bot check 1                           | A hidden field that only automated fillers complete. If filled, the visitor gets the normal "check your inbox" answer and nothing is sent.          |
| Bot check 2                           | A form sent less than two seconds after its page loaded is asked to submit again. This needs JavaScript; a form posted without it skips this check. |
| Same-site rule                        | A browser post is accepted only from the address being served or from `SITE_URL`. Posts from other web sites get 403.                               |
| Key missing                           | 503, "Email following is not connected yet".                                                                                                        |
| Success                               | Buttondown's 201 becomes "Check your inbox". The visitor is told they are not subscribed until they confirm.                                        |
| Address already exists                | "Already on the list".                                                                                                                              |
| Wrong address according to Buttondown | "That address does not look right".                                                                                                                 |
| Daily limit or rate limit             | 503, "Too many sign-ups right now".                                                                                                                 |
| Newsletter not accepting subscribers  | 503, "Email following is paused".                                                                                                                   |
| Anything else, including a wrong key  | 502, "We could not sign you up. Nothing was saved." The reason is written to the log.                                                               |

The request sent to Buttondown for a sign-up:

```json
{
  "email_address": "<the address typed>",
  "metadata": {
    "guild_project": "<project name>",
    "guild_page": "<site address>/projects/<project name>/"
  },
  "referrer_url": "<address of the page the form was on>",
  "utm_source": "<only if the page address has it>",
  "utm_medium": "<only if the page address has it>",
  "utm_campaign": "<only if the page address has it>",
  "tags": ["project-<project name>"],
  "ip_address": "<only with BUTTONDOWN_FORWARD_IP=1>"
}
```

Headers: `Authorization: Token <BUTTONDOWN_API_KEY>`, `Content-Type:
application/json`, and `X-Buttondown-Collision-Behavior: add` only when
`BUTTONDOWN_COLLISION=add`.

Log lines start with `subscribe:` and contain a status code and, when
Buttondown gives one, its error code. They never contain an email address or
the key.

## Step 4: the real-world test

Run every step with addresses you control. Never enter another person's
address. Record each result in a new file,
`docs/development/logs/<date>-email-end-to-end.md`, and copy the table below
into it. If a step fails, write down exactly what happened. Until every step
has a result, email following is "not verified".

Before starting: the key is set on the host, `SITE_URL` is the address you
are testing on, and you can see the hosting log.

| #   | Step                                                                                                                | Expected result                                                                                                | Result |
| --- | ------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------- | ------ |
| 1   | Key check from step 2                                                                                               | `HTTP 200`                                                                                                     |        |
| 2   | Open a project page. Before the key was set, submit an address (if you have not yet set the key)                    | "Email following is not connected yet"                                                                         |        |
| 3   | Set the key. Submit address **A** on the Ferroline page                                                             | "Check your inbox" with address A shown; you stay on the page; the form is replaced by the message             |        |
| 4   | In Buttondown, open Subscribers and find A                                                                          | A is listed as **unactivated** (pending confirmation). Note whether it has the tag `project-ferroline`.        |        |
| 5   | Wait for the confirmation email                                                                                     | It arrives. Note how long it took, the sender address, and whether it landed in the spam folder                |        |
| 6   | Read the confirmation email                                                                                         | It names the newsletter and asks to confirm. Note anything that reads wrong                                    |        |
| 7   | Click the confirmation link                                                                                         | The page it opens is Buttondown's. Write down its address. In Buttondown, A is now **regular** (active)        |        |
| 8   | Submit A again on the Ferroline page                                                                                | "Already on the list"                                                                                          |        |
| 9   | Submit A on the Loam page                                                                                           | Write down what happens. Expected: "Already on the list", and Loam is not recorded for A                       |        |
| 10  | Send a test email from Buttondown to A                                                                              | It arrives. Note the sender address                                                                            |        |
| 11  | Click unsubscribe in that email                                                                                     | One click. Write down the page it opens. In Buttondown, A is **unsubscribed**                                  |        |
| 12  | Submit A on the Ferroline page again                                                                                | Write down what happens. A must not become active again without a new confirmation email                       |        |
| 13  | Submit an address that is written wrongly but passes the browser's check, for example `name@localhost`              | "That address does not look right" or "We could not sign you up". Nothing is saved                             |        |
| 14  | Turn JavaScript off in the browser, reload the page, submit address **B**                                           | A status page: "Check your inbox". Turn JavaScript back on. Confirm B using its email so B is not left pending |        |
| 15  | Repeat steps 3 to 7 with address **C** at a different mail provider (for example one webmail service and one other) | Same results. Note any difference in delivery time or spam placement                                           |        |
| 16  | Look at the hosting log for lines starting `subscribe:`                                                             | Only status codes and error codes. No email address, no API key                                                |        |
| 17  | Look for the address of the preview in a search engine a week later                                                 | Nothing is indexed                                                                                             |        |

Do not try to reach the daily limit of 100 on purpose. If a visitor ever
reaches it, they see "Too many sign-ups right now" and nothing is lost.

After the test, delete A, B and C from Buttondown's subscribers, or label
them as test addresses.

## Decisions that need the real account

- **Tags and the plan.** If the plan has no tags, the log shows
  `Buttondown refused the tag (feature_disabled); continuing without tags`
  once per sign-up, and every subscriber still records the project as
  `guild_project`. Counting subscribers per project is easier with tags.
- **One address following several projects.** By default Buttondown refuses
  an address that already exists, so following a second project with the same
  address does not record the second project. Buttondown offers an "add"
  behaviour that merges the new data, but its description says that for
  someone who has unsubscribed it subscribes them again as a regular
  subscriber unless the request also says `type: "unactivated"`. Guild's
  endpoint does not send that. So `BUTTONDOWN_COLLISION=add` can re-subscribe
  someone who unsubscribed, which is not acceptable. Use `add` only after it
  has been changed to send `type: "unactivated"` and steps 9 and 12 have been
  repeated. This is open question Q8.
- **Visitor network addresses.** Buttondown has a sign-up firewall. If it
  refuses sign-ups, the hosting log shows `code ip_address_spammy` and the
  visitor sees "We could not sign you up". Buttondown uses the visitor's
  network address, when provided, to judge sign-ups. If this happens, set
  `BUTTONDOWN_FORWARD_IP=1` and add a sentence about it to the privacy
  notice. This is open question Q7.
- **Sending address.** Mail is sent from Buttondown's domain unless a custom
  domain is set up with SPF, DKIM and DMARC records (open question Q3). Note
  the sender address in steps 5 and 10.
- **No CAPTCHA.** The endpoint's bot checks are cheap to get around for a
  script that waits two seconds. Buttondown's own checks are the next line. If
  abuse happens, add Cloudflare Turnstile in front of the form.

## What has and has not been verified

Verified in the development environment on 29 December 2026:

- The unit and browser tests for the restarted site (counts are in
  `docs/development/CURRENT-STATE.md`). The form was exercised end to end
  against a stand-in that answers like Buttondown: created, already exists,
  wrong address, rate limited, daily limit, paused newsletter, refused tag,
  refused key, server error, network failure, firewall refusal.
- Every field the endpoint sends, and every status code it handles, matches
  Buttondown's published API description.
- The form works with and without JavaScript. The key and the email address
  never appear in a log line.
- Two real requests to Buttondown with a deliberately wrong key: their API
  answered HTTP 401 `authentication_invalid`, and through the site's own
  endpoint a visitor would get "We could not sign you up. Nothing was saved",
  with the cause in the log.

Not verified, because there is no account:

- That a confirmation email is sent and arrives.
- What the confirmation and unsubscribe links open.
- Subscriber states, tags and metadata as seen in the Buttondown dashboard.
- What happens when one address follows a second project, and when an
  unsubscribed address signs up again.
- The daily limit and the rate limit as Buttondown actually sends them.
- The sign-up firewall.
- The endpoint running on Cloudflare with a real key. (It was run in
  Cloudflare's local runtime without a key.)

## Sources

Read on 29 December 2026:

- API description (OpenAPI): <https://docs.buttondown.com/openapi.json>
- Authentication and where keys are managed: <https://docs.buttondown.com/api-authentication>
- Rate limits: <https://docs.buttondown.com/api-rate-limits>
- Error codes and their shape: <https://docs.buttondown.com/api-error-codes>
- Response codes: <https://docs.buttondown.com/api-response-codes>
- Double opt-in: <https://docs.buttondown.com/double-opt-in>
- Privacy policy: <https://buttondown.com/legal/privacy>
