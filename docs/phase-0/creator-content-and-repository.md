# Real project information and the public repository

Status: **review and recommendation. Nothing has been changed.** The
repository's visibility, and where data is stored, are the product owner's
decisions. No creator material exists yet.

## The facts, checked on 29 December 2026

| Fact                                                                                                                      | Evidence                                                                                                                             |
| ------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------ |
| The GitHub repository can be read by anyone, without logging in                                                           | `git ls-remote` against `https://github.com/izumitempest/guild` succeeds with no credentials                                         |
| It currently publishes the complete product specification, the development logs, the first attempt and the restarted site | These are tracked files on `main` and `restart/phase-0`                                                                              |
| Commit history carries a personal name and a personal email address                                                       | 20 commits on `main` are authored with a name and a Gmail address; 10 on the restart branch use a project-only identity              |
| No secrets were found                                                                                                     | Tracked files and every commit on both branches were searched for common key and token patterns; no matches. This is not a guarantee |
| The deployed pages will be public at their address                                                                        | `noindex` keeps search engines out; it does not stop anyone who has the address                                                      |
| Subscribers' email addresses never enter the repository                                                                   | They are held by Buttondown only                                                                                                     |

## Why this matters for creators

A real page is built from two things kept in the repository: a data file with
the project's text, and its screenshots. On a public repository:

1. **Material is public from the first commit**, before the creator has
   approved the page.
2. **Removal from the page does not remove it from the repository.** Earlier
   versions stay readable in the history. Copies may exist in forks and in
   archives of GitHub. Removing them from the history means rewriting it.
3. **A replacement screenshot stays in the history.** If a creator sends a
   screenshot and later sends a corrected one, the first is still there.
4. **Consent given for a page is not consent for a public repository.** Most
   creators will not have thought about it.
5. **Permission records must never be committed.** The permission checklist
   records an email address and a channel. It belongs in the product owner's
   records, not in Git, whatever the repository's visibility.

## Options

| Option                                              | What it involves                                                                                                                                                   | Protects creators by                                        | Costs                                                                                      |
| --------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------ | ----------------------------------------------------------- | ------------------------------------------------------------------------------------------ |
| **A. Make the repository private**                  | One setting on GitHub. Done before any creator material is committed and before creators are asked                                                                 | Nothing creator-related is public unless the page itself is | The "Source" link in the footer would open a private page; it must be removed or changed   |
| **B. Public code, private data (two repositories)** | Creator files and screenshots live in a private repository or a private folder; the build takes them from there; the public repository keeps only code and samples | Creator material never enters the public repository at all  | A build change, a second repository to manage, and a deployment step that joins the two    |
| **C. Stay public with creators' agreement**         | Every creator is told that the repository is public and agrees in writing, per item                                                                                | Only what each creator agrees to                            | Withdrawal can never be complete. Not recommended for a pilot that asks a favour of people |

## Recommendation

**Choose A now: make the repository private before recruiting creators.**
Then decide later, if a public source repository becomes a goal, whether to
move to B.

Reasons:

- It is one setting, with no engineering, and it takes effect before any
  creator material exists.
- It also stops publishing the product specification, the development logs
  and the personal email address in the commit history, which may not have
  been intended.
- Cloudflare Pages and GitHub Actions both work with private repositories
  (GitHub Actions has a monthly minutes quota on private repositories for
  free accounts, far above what this project uses).
- B is the right long-term shape if the code must stay public, but it adds
  work and a second place where mistakes can happen. It does not need to be
  solved to start the experiment.

Whatever the choice, three rules apply:

1. Permission records and correspondence with creators are never committed.
2. A creator's page is published only after the creator has approved the
   draft in writing.
3. Creators are told the truth about the page itself: anyone with the address
   can read it; search engines are told to ignore it.

## What the product owner does for option A

1. On GitHub, open the repository's settings and change its visibility to
   private.
2. Tell the development side. Two small changes follow: the "Source" link in
   the page footer is removed or points somewhere public, and the hosting is
   re-authorised if the host asks for access to the private repository.
3. This closes open question Q9.

## What changes if option B is chosen later

- The build reads project data and screenshots from a directory given by an
  environment variable, so the public repository holds only code, samples
  and tests.
- The private repository holds `data/projects/<name>.json` and
  `assets/screenshots/<name>/…` for real projects.
- Deployment runs from a machine or service that has both, and deploys with
  Wrangler (see `deployment.md`).
- The public repository is checked before every push for files that do not
  belong there.

## What was done in this review

One protective change, unrelated to visibility: Wrangler's local secrets file
(`.dev.vars`) is now ignored by Git, so a key stored for local testing cannot
be committed by accident. Nothing else was changed. No repository setting was
touched and no data was moved.
