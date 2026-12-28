# Email subscriptions: setup and verification

Status: the integration is built and tested against a stand-in for Buttondown.
It has **not** been tested with a real Buttondown account. No confirmation
email has ever been sent from this site.

## How it works

1. The visitor types an address on a project page and presses "Follow by email".
2. The form posts to our own endpoint, `/api/subscribe`
   (`phase0/functions/api/subscribe.js`). With JavaScript the status appears
   inline; without it the visitor is shown a status page.
3. The endpoint checks the address and the project, applies two cheap bot
   checks, and calls Buttondown's API to create the subscriber.
4. Buttondown keeps the subscriber **unactivated** and sends them an email with
   a confirmation link. This is Buttondown's mandatory double opt-in. Nothing
   in our code can skip it.
5. Only after the visitor clicks that link does Buttondown mark them as a
   regular subscriber.

Every email Buttondown sends for us includes their unsubscribe link. One click
unsubscribes. We do not build anything for unsubscribe on purpose: an
unsubscribe form on our site would let anyone unsubscribe anyone else.

## What you need to do

### 1. In Buttondown

| Step                                       | Where                                 | Notes                                                                                                                                                                          |
| ------------------------------------------ | ------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Create the account and one newsletter      | buttondown.com                        | One newsletter holds all Phase 0 subscribers. Each subscriber is tagged with the project they followed.                                                                        |
| Create an API key                          | Settings → API                        | This is the only value the site needs. Copy it once; treat it like a password.                                                                                                 |
| Note the newsletter's name and description | Settings                              | They appear in the confirmation email the visitor receives.                                                                                                                    |
| Optional: customise the confirmation email | Settings → Subscribing → Confirmation | Buttondown's docs say this needs a paid plan. The default email asks the reader to confirm and says they can ignore it if they did not subscribe, which is enough for Phase 0. |

Double opt-in does not need to be switched on. Buttondown requires it for all
newsletters by default.

### 2. On the hosting side

Set these environment variables in the hosting dashboard. Never put them in
the repository.

| Variable                | Required | Value                                                                                                                                                                        |
| ----------------------- | -------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `BUTTONDOWN_API_KEY`    | Yes      | The API key from step 1                                                                                                                                                      |
| `SITE_URL`              | Yes      | The full public address of the site, with no trailing slash, for example `https://guild-preview.example`. Used for links in status pages and for the build's canonical URLs. |
| `BUTTONDOWN_TAGS`       | No       | Leave unset to tag each subscriber `project-<slug>`. Set to `0` to send no tags.                                                                                             |
| `BUTTONDOWN_FORWARD_IP` | No       | Leave unset (off). Set to `1` only if you decide to pass the visitor's IP address to Buttondown; see "Decisions for you" below.                                              |
| `BUTTONDOWN_COLLISION`  | No       | Leave unset. See "Decisions for you" below before setting it to `add`.                                                                                                       |

#### Option A: Cloudflare Pages

The CI workflow already targets Cloudflare Pages for the first attempt's site.

1. In Cloudflare, create a Pages project connected to this repository (or
   create it directly with Wrangler, see step 4).
2. Build settings for the project:

   | Setting                | Value                                              |
   | ---------------------- | -------------------------------------------------- |
   | Root directory         | `/` (the repository root, where `package.json` is) |
   | Build command          | `npm ci && npm run build:p0`                       |
   | Build output directory | `phase0/dist`                                      |

3. Add the environment variables above to the project (Settings → Variables
   and Secrets). Mark `BUTTONDOWN_API_KEY` as a secret.
4. Or deploy from your machine without connecting the repository:

   ```sh
   npm ci
   npm run build:p0
   cd phase0
   npx wrangler@4 pages deploy dist --project-name <your-pages-project-name>
   ```

   Wrangler picks up `phase0/functions/` automatically as Pages Functions, so
   `/api/subscribe` works. The `_headers` file in the build output keeps every
   page out of search indexes.

#### Option B: any machine that runs Node

```sh
npm ci
npm run build:p0
PORT=8080 SITE_URL=https://guild-preview.example BUTTONDOWN_API_KEY=... \
  npm run serve:p0
```

This runs `phase0/scripts/serve.mjs`, which serves the pages and the same
endpoint in one process. Put HTTPS in front of it. It is meant for a small
pilot.

### 3. Check it is connected

Open a project page on the deployed site. If the API key is missing or wrong,
submitting the form shows "Email following is not connected yet" (missing) or
"We could not sign you up" (rejected). Neither says anything was saved.

## The end-to-end test (needs a real address you control)

Do this once after connecting the account, and record the outcome in a new log
entry under `docs/development/logs/`. Do not mark email as working before it.

| #   | Step                                                      | Expected                                                                                                                          | Result |
| --- | --------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------- | ------ |
| 1   | Submit an address you control on a project page           | "Check your inbox" with that address; you stay on the page                                                                        |        |
| 2   | Look in Buttondown under Subscribers                      | The address is listed as **unactivated** (or "pending confirmation") with the tag `project-<slug>` and metadata `guild_project`   |        |
| 3   | Open the confirmation email                               | It asks you to confirm and names the newsletter                                                                                   |        |
| 4   | Click the confirmation link                               | The subscriber becomes **regular** (active) in Buttondown                                                                         |        |
| 5   | Note which page the link lands on                         | Record the address. If Buttondown allows a custom landing page, record the setting                                                |        |
| 6   | Submit the same address again on the same page            | "Already on the list"                                                                                                             |        |
| 7   | Submit the same address on a different project page       | Record what happens. With the default settings expect "Already on the list", and check whether the second project's tag was added |        |
| 8   | Send a test email from Buttondown to that subscriber      | It arrives                                                                                                                        |        |
| 9   | Click unsubscribe in that email                           | One click; the subscriber becomes unsubscribed in Buttondown. Record which page you land on                                       |        |
| 10  | Submit the unsubscribed address on a project page         | Record what happens. It must not become active again without a new confirmation                                                   |        |
| 11  | In the hosting logs, look for lines starting `subscribe:` | Only status codes and error codes. No email addresses, no API key                                                                 |        |

## Decisions for you

- **Tags and plans.** Buttondown's docs say creating new tags requires a paid
  plan (Basic or higher). If tags are refused, the endpoint retries without the
  tag and still records the project in the subscriber's metadata. Counting
  subscribers per project is easier with tags, so check whether your plan has
  them.
- **One address following several projects.** By default Buttondown refuses a
  subscriber who already exists, so a person who follows a second project with
  the same address is told they are already on the list and the second project
  is not recorded for them. Buttondown offers an "add" behaviour that merges
  the new tag, but its docs say it can also reactivate someone who has
  unsubscribed unless the request is marked unconfirmed. I have not been able
  to test what that means in practice. Run test steps 7 and 10 before setting
  `BUTTONDOWN_COLLISION=add`.
- **Visitor IP addresses.** Buttondown recommends forwarding the visitor's IP
  address so their abuse checks can judge sign-ups; otherwise they say repeated
  requests from one server address may be blocked. Forwarding is off by default
  so that visitor IPs are not passed on. If sign-ups start failing with a
  rate-limit or spam message, set `BUTTONDOWN_FORWARD_IP=1` and add a line about
  it to the privacy notice.
- **Daily limit.** Buttondown's documented default is 100 API requests per day
  per newsletter, rising with reputation. That is plenty for five pages. If it
  is reached, visitors see "Too many sign-ups right now" and nothing is lost.
- **Spam protection.** There is no CAPTCHA. The endpoint uses a hidden field
  that only bots fill in, refuses forms sent within two seconds of the page
  loading, refuses posts from other web sites, and relies on Buttondown's own
  abuse checks after that. If abuse happens, add Cloudflare Turnstile in front
  of the form.
- **Sending domain.** Mail is sent from Buttondown's own domain unless you set
  up a custom domain with SPF, DKIM and DMARC (open question Q3).

## What has and has not been verified

Verified here, with automated tests:

- The form works with and without JavaScript.
- Success, already subscribed, invalid address, not connected, rate limited,
  paused newsletter and provider failure each produce their own message.
- The API key and the email address never appear in a response or a log line.
- A refused tag is retried without tags.
- One real request to Buttondown's API with an invalid key was rejected with
  HTTP 401 and reported as "We could not sign you up".

Not verified, because there is no account yet:

- That a confirmation email is sent and arrives.
- What the confirmation click lands on.
- Subscriber states and tags in the Buttondown dashboard.
- The unsubscribe flow.
- Behaviour when one address follows several projects.
- Deployment to Cloudflare Pages.
