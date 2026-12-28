# Deploying the Phase 0 site

Status: **nothing has been deployed.** There are no Cloudflare credentials in
the development environment, so no preview exists yet. The steps below were
checked as far as possible without an account: the built site and the email
endpoint were run in Cloudflare's local runtime (Wrangler 4.177.0,
`wrangler pages dev`) and every kind of address was requested by hand. The
steps that need the account are marked "not yet run".

The deployment described here is a **preview for review**, not a launch:

- every page is marked `noindex` (a `<meta>` tag in the HTML and an
  `X-Robots-Tag` header from `_headers`);
- the projects are labelled as samples on every page;
- no custom domain and no DNS change are involved. The site stays on the
  address the host gives it.

## What is deployed

`npm run build:p0` writes everything the host needs into `phase0/dist`:

| In the build                                     | Served as                                                                      |
| ------------------------------------------------ | ------------------------------------------------------------------------------ |
| `index.html`                                     | `/`                                                                            |
| `projects/<name>/index.html`                     | `/projects/<name>/`                                                            |
| `privacy/index.html`, `subscriptions/index.html` | `/privacy/`, `/subscriptions/`                                                 |
| `404.html`                                       | shown with status 404 for any other address                                    |
| `assets/` (one stylesheet, fonts, preview cards) | `/assets/…`                                                                    |
| `_headers`                                       | read by Cloudflare Pages; adds `X-Robots-Tag: noindex, nofollow` to every page |

`phase0/functions/api/subscribe.js` is not in the build output. It is the email
endpoint and is uploaded separately as a Pages Function (Option A) or run by
the Node adapter (Option B).

`SITE_URL` is optional. Without it the pages have no canonical or social
sharing address. With it (for example `SITE_URL=https://guild-preview.example`)
those addresses are filled in.

## Option A: Cloudflare Pages, deployed from your machine

Cloudflare's rule for this route is: "if a `functions` folder exists where the
command is run, that `functions` folder will be uploaded with the project".
Our functions folder is `phase0/functions/`, so the command must be run from
`phase0/`.

```sh
# 1. Install and build. Use the address you expect the preview to have.
#    If you do not know it yet, leave SITE_URL out and rebuild later.
npm ci
SITE_URL=https://<project-name>.pages.dev npm run build:p0

# 2. Log in to Cloudflare once (opens a browser).
npx wrangler@4 login

# 3. Deploy. The first run asks you to confirm the project name and the
#    production branch; later runs reuse them.
cd phase0
npx wrangler@4 pages deploy dist --project-name <project-name>
cd ..

# 4. Store the email settings. Each command asks for the value; the value is
#    not written to the shell history. Do not put the API key on the command line.
npx wrangler@4 pages secret put BUTTONDOWN_API_KEY --project-name <project-name>
npx wrangler@4 pages secret put SITE_URL --project-name <project-name>
```

`SITE_URL` is not a secret, but storing it the same way keeps all settings in
one place. The other settings from `email-setup.md` (`BUTTONDOWN_TAGS`,
`BUTTONDOWN_FORWARD_IP`, `BUTTONDOWN_COLLISION`) can stay unset for the preview.

Wrangler prints a notice recommending Cloudflare's newer `cf` command-line
tool. Wrangler 4 still works and is what these steps use. `cf` has not been
tried here.

Each deployment gets its own address (`<id>.<project-name>.pages.dev`) and the
project has a stable address (`<project-name>.pages.dev`). Either is fine for
review. To see earlier deployments: `npx wrangler@4 pages deployment list
--project-name <project-name>`. Rolling back to an earlier deployment is done
in the Cloudflare dashboard (Workers & Pages → the project → Deployments).
Neither command was run here.

### What was checked locally with Wrangler, and what was not

Checked on 28 December 2026 with `wrangler pages dev dist` run from
`phase0/`, which uses the same function and the same build output as a real
deployment:

| Request                                             | Result                                                       |
| --------------------------------------------------- | ------------------------------------------------------------ |
| `GET /` and `GET /projects/ferroline/`              | 200, with `X-Robots-Tag: noindex, nofollow`                  |
| `GET /nope/`                                        | 404 with the Guild "There is no page at this address" page   |
| `POST /api/subscribe` without a key                 | 503 `not_configured`, "Email following is not connected yet" |
| `GET /api/subscribe`                                | 405                                                          |
| `GET /assets/site.css`, a font file, a preview card | 200 with the right content type                              |

The 404 result needed a fix: without a `404.html` in the output, Pages answers
an unknown address with the home page and status 200. The build now writes
`404.html`.

Not checked, because they need the account: the upload itself, the real
address, settings reaching the deployed function, the real Buttondown API being
called from Cloudflare, and log output in the dashboard.

### The other Pages route, a project connected to GitHub, is not prepared

The CI workflow deploys the first attempt's site that way. For the restarted
site I did not write settings for that route, because of one rule I could not
confirm: Cloudflare's documentation says the functions folder must be at the
root of the Pages project, and ours is under `phase0/`. Either the functions
folder moves to the repository root, or the project's root directory is set to
`phase0`, and I could not confirm here that the build command works from
there. Until that is settled, use the steps above. This is a decision for
before launch, not for the preview (see `hosting-and-launch-checklist.md`).

### What the existing CI deploy job does

`.github/workflows/ci.yml` has a job called "Deploy to Cloudflare Pages
(staging)". It runs only on a push to `main`, only if Cloudflare secrets are
set in the repository, and it deploys the **first attempt's** build output
(`dist/`, from `npm run build`) to a Pages project called `guild-phase0`. It is
unchanged and does not deploy the restarted site. Pull requests do not trigger
it.

## Option B: a machine that runs Node

```sh
npm ci
SITE_URL=https://<address> npm run build:p0
PORT=8080 \
SITE_URL=https://<address> \
BUTTONDOWN_API_KEY=<key> \
node phase0/scripts/serve.mjs
```

This one process serves the pages and the email endpoint. It was checked in the
same way as Option A (static pages with the noindex header, 404 with the 404
page, 503 without a key, 405 for a GET to the endpoint). Put HTTPS in front of
it. It is meant for a small pilot.

## After deploying: check these on the real address

Record the outcome in a new log entry under `docs/development/logs/`.

1. Open the home page and one project page. Both load with the site's styles
   and fonts.
2. Open a made-up address. You get the "There is no page at this address" page,
   and the browser's network panel shows status 404.
3. View the response headers of the home page. `X-Robots-Tag: noindex,
nofollow` is present.
4. Submit the email form before connecting Buttondown. It says "Email following
   is not connected yet".
5. Then follow the end-to-end test in `email-setup.md`.
6. Search for the preview address in a search engine a week later. Nothing
   should be indexed.

## Before a public launch

See `hosting-and-launch-checklist.md`. In short, and none of it is done: real
projects replace the samples, the sample banners and `noindex` are removed,
`SITE_URL` is set to the real domain, the domain and DNS are changed only with
the product owner's permission, and the email flow is tested end to end.
